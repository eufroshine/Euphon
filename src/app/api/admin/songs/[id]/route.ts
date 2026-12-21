import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { deleteB2Object } from "@/lib/b2";
import { cleanArtists, joinArtists, MAX_ARTISTS } from "@/lib/artists";

export const runtime = "nodejs";

const KEY = {
  audio: /^audio\/[0-9a-f-]{36}-[a-z0-9.-]+$/,
  cover: /^covers\/[0-9a-f-]{36}-[a-z0-9.-]+$/,
};

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
const forbidden = () => bad("Hanya admin yang boleh mengelola lagu.", 403);

/** Menghapus file B2; mengembalikan pesan peringatan jika ada masalah. */
async function cleanup(keys: string[]): Promise<string | null> {
  let hidden = false;
  for (const key of keys.filter((k) => /^(audio|covers)\//.test(k))) {
    try {
      if (!(await deleteB2Object(key))) hidden = true;
    } catch (e) {
      console.error("[admin] gagal menghapus file B2:", key, e);
      return "Data tersimpan, tetapi file lama di Backblaze gagal dihapus. Cek capability key (writeFiles, deleteFiles, listFiles).";
    }
  }
  return hidden ? "File hanya disembunyikan di Backblaze. Beri key izin listFiles dan deleteFiles agar terhapus permanen." : null;
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return forbidden();
  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return bad("Body tidak valid.");
  }

  const patch: Record<string, unknown> = {};

  if ("title" in body) {
    const v = String(body.title ?? "").trim();
    if (!v || v.length > 200) return bad("Judul tidak valid.");
    patch.title = v;
  }
  if ("artists" in body) {
    const list = cleanArtists(body.artists);
    if (!list) return bad(`Artis tidak valid (1–${MAX_ARTISTS} nama, maks. 100 karakter per nama).`);
    patch.artists = list;
    patch.artist = joinArtists(list);
  }
  if ("album" in body) {
    const v = String(body.album ?? "").trim();
    if (v.length > 200) return bad("Nama album terlalu panjang.");
    patch.album = v || null;
  }
  if ("audioKey" in body) {
    if (typeof body.audioKey !== "string" || !KEY.audio.test(body.audioKey)) return bad("Key audio tidak valid.");
    patch.audio_url = body.audioKey;
  }
  if ("coverKey" in body) {
    const k = body.coverKey;
    if (k !== null && (typeof k !== "string" || !KEY.cover.test(k))) return bad("Key cover tidak valid.");
    patch.cover_url = k;
  }
  if ("duration" in body) {
    const d = Number(body.duration);
    if (!Number.isFinite(d) || d < 0) return bad("Durasi tidak valid.");
    patch.duration = Math.round(d);
  }
  if (!Object.keys(patch).length) return bad("Tidak ada perubahan.");

  const { supabase } = admin;

  const { data: old } = await supabase.from("songs").select("audio_url, cover_url").eq("id", id).maybeSingle();
  if (!old) return bad("Lagu tidak ditemukan.", 404);

  const { data: updated, error } = await supabase.from("songs").update(patch).eq("id", id).select("id").maybeSingle();
  if (error) return bad(error.message, 500);
  if (!updated) return bad("Perubahan ditolak database. Pastikan policy UPDATE sudah dibuat di Supabase.", 403);

  const stale: string[] = [];
  if (patch.audio_url && old.audio_url !== patch.audio_url) stale.push(old.audio_url);
  if ("cover_url" in patch && old.cover_url && old.cover_url !== patch.cover_url) stale.push(old.cover_url);

  const warning = await cleanup(stale);
  return NextResponse.json({ ok: true, ...(warning && { warning }) });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return forbidden();
  const { id } = await params;
  const { supabase } = admin;

  const { data: song } = await supabase.from("songs").select("audio_url, cover_url").eq("id", id).maybeSingle();
  if (!song) return bad("Lagu tidak ditemukan.", 404);

  // Hapus baris dulu; jika gagal, file di B2 tetap aman
  const { data: removed, error } = await supabase.from("songs").delete().eq("id", id).select("id").maybeSingle();
  if (error) return bad(error.message, 500);
  if (!removed) return bad("Penghapusan ditolak database. Cek policy DELETE di Supabase.", 403);

  const warning = await cleanup([song.audio_url, song.cover_url].filter((k): k is string => !!k));
  return NextResponse.json({ ok: true, ...(warning && { warning }) });
}