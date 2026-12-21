// Server-side only: lagu yang diunggah sendiri (tabel songs di Supabase + file di Backblaze B2)
import { createClient } from "@supabase/supabase-js";
import { signedGetUrl } from "@/lib/b2";
import type { Track } from "@/types/track";
import type { Album } from "@/types/album";

function db() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
}

interface Row {
  id: string;
  title: string;
  artist: string;
  audio_url: string; // object key di B2
  cover_url: string | null; // object key di B2
  duration: number;
  artists: string[] | null;
  album: string | null;
}

function toTrack(r: Row): Track {
  return {
    id: r.id,
    title: r.title,
    artist: r.artist,
    // Cover diambil lewat /api/cover/[id] supaya URL stabil (presigned URL dibuat saat diminta).
    // Parameter v hanya untuk memecah cache browser saat cover diganti.
    artwork: r.cover_url ? `/api/cover/${r.id}?v=${encodeURIComponent(r.cover_url)}` : null,
    duration: r.duration ?? 0,
    source: "euphon",
    sources: ["euphon"],
    artists: r.artists?.length ? r.artists : [r.artist],
    album: r.album ?? undefined,
  };
}

export async function getTrending(): Promise<Track[]> {
  const { data, error } = await db()
    .from("songs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(24);
  if (error) throw error;
  return (data ?? []).map(toTrack);
}

export async function searchTracks(query: string): Promise<Track[]> {
  const q = query.replace(/[,()%*\\]/g, " ").trim();
  if (!q) return [];
  const { data, error } = await db()
    .from("songs")
    .select("*")
    .or(`title.ilike.%${q}%,artist.ilike.%${q}%,album.ilike.%${q}%`)
    .limit(24);
  if (error) throw error;
  return (data ?? []).map(toTrack);
}

export async function searchAlbums(query: string): Promise<Album[]> {
  const q = query.replace(/[,()%*\\]/g, " ").trim();
  if (!q) return [];

  const { data, error } = await db()
    .from("songs")
    .select("*")
    .ilike("album", `%${q}%`)
    .order("created_at", { ascending: true })
    .limit(120);
  if (error) throw error;

  const groups = new Map<string, Album>();
  for (const r of (data ?? []) as Row[]) {
    if (!r.album?.trim()) continue;
    const key = r.album.trim().toLowerCase();
    const t = toTrack(r);
    const g = groups.get(key);
    if (g) {
      g.tracks.push(t);
      if (!g.artwork && t.artwork) g.artwork = t.artwork;
      if (g.artist !== t.artist) g.artist = "Various Artists";
    } else {
      groups.set(key, { id: key, source: "euphon", title: r.album.trim(), artist: t.artist, artwork: t.artwork, tracks: [t] });
    }
  }
  return [...groups.values()];
}

export async function getAll(): Promise<Track[]> {
  const { data, error } = await db()
    .from("songs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw error;
  return (data ?? []).map(toTrack);
}

async function signedFor(id: string, column: "audio_url" | "cover_url"): Promise<string | null> {
  try {
    const { data, error } = await db()
      .from("songs")
      .select("audio_url, cover_url")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      console.error("[euphon] Supabase error:", error);
      return null;
    }
    const key = data?.[column];
    if (!key) return null;
    // Baris lama mungkin masih menyimpan URL penuh, bukan object key
    return key.startsWith("http") ? key : await signedGetUrl(key);
  } catch (error) {
    console.error("[euphon] B2 error:", error);
    return null;
  }
}

export const getStreamUrl = (id: string) => signedFor(id, "audio_url");
export const getCoverUrl = (id: string) => signedFor(id, "cover_url");