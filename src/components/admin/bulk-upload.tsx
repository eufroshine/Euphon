"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { joinArtists } from "@/lib/artists";
import { getDuration, uploadFile } from "@/lib/upload-client";
import { Input } from "@/components/ui/input";
import { ArtistInput } from "./artist-input";

const MAX_AUDIO = 60 * 1024 * 1024;
const MAX_COVER = 5 * 1024 * 1024;
const MAX_FILES = 50;
const CONCURRENCY = 2;

type Status = "pending" | "uploading" | "done" | "error";

interface Row {
  id: string;
  file: File;
  title: string;
  artists: string[];
  touched: boolean; // artis diubah manual → tidak ikut kolom "untuk semua"
  status: Status;
  error?: string;
}

function titleFromFilename(name: string) {
  const t = name
    .replace(/\.[^.]+$/, "") // ekstensi
    .replace(/^\s*\d{1,3}\s*[-_.)]\s*/, "") // "01 - ", "01. ", "1_"
    .replace(/_+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return t || name;
}

async function pool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]);
    })
  );
}

const fileInput =
  "mt-1 block w-full text-sm text-warmgray file:mr-3 file:rounded-full file:border-0 file:bg-elev file:px-4 file:py-2 file:text-sm file:text-ivory";

export function BulkUpload({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const [rows, setRows] = useState<Row[]>([]);
  const [globalArtists, setGlobalArtists] = useState<string[]>([]);
  const [cover, setCover] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [album, setAlbum] = useState("");

  const patchRow = (id: string, p: Partial<Row>) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...p } : r)));

  function addFiles(list: FileList | File[]) {
    const all = Array.from(list);
    const audio = all.filter((f) => f.type.startsWith("audio/"));
    const take = audio.slice(0, Math.max(0, MAX_FILES - rows.length));

    setRows((prev) => [
      ...prev,
      ...take.map(
        (file): Row => ({
          id: crypto.randomUUID(),
          file,
          title: titleFromFilename(file.name),
          artists: [...globalArtists],
          touched: false,
          status: "pending",
        })
      ),
    ]);

    const skipped = all.length - take.length;
    setMessage(skipped > 0 ? `${skipped} file dilewati (bukan audio atau melebihi batas ${MAX_FILES} file).` : null);
  }

  function changeGlobalArtists(v: string[]) {
    setGlobalArtists(v);
    setRows((prev) => prev.map((r) => (r.touched || r.status === "done" ? r : { ...r, artists: [...v] })));
  }

  function applyToAll() {
    setRows((prev) =>
      prev.map((r) => (r.status === "done" ? r : { ...r, artists: [...globalArtists], touched: false }))
    );
  }

  function onPickCover(f: File | null) {
    if (f && f.size > MAX_COVER) {
      setMessage("Cover melebihi 5 MB.");
      return;
    }
    setCover(f);
  }

  async function processRow(r: Row) {
    const title = r.title.trim();
    if (!title || r.artists.length === 0) {
      return patchRow(r.id, { status: "error", error: "Judul dan minimal satu artis wajib diisi." });
    }
    if (r.file.size > MAX_AUDIO) return patchRow(r.id, { status: "error", error: "Melebihi 60 MB." });

    patchRow(r.id, { status: "uploading", error: undefined });
    try {
      const [duration, audioKey, coverKey] = await Promise.all([
        getDuration(r.file),
        uploadFile(r.file, "audio"),
        cover ? uploadFile(cover, "cover") : Promise.resolve(null),
      ]);

      const { error } = await createClient().from("songs").insert({
        title,
        artist: joinArtists(r.artists),
        artists: r.artists,
        audio_url: audioKey,
        cover_url: coverKey,
        duration,
        uploaded_by: userId,
        album: album.trim() || null,
      });
      if (error) throw new Error(error.message);

      patchRow(r.id, { status: "done" });
    } catch (e) {
      console.error("UPLOAD ERROR:", e);
      patchRow(r.id, { status: "error", error: e instanceof Error ? e.message : "Gagal mengunggah." });
    }
  }

  async function submit() {
    const todo = rows.filter((r) => r.status === "pending" || r.status === "error");
    if (!todo.length) return;
    setBusy(true);
    setMessage(null);

    await pool(todo, CONCURRENCY, processRow);

    qc.invalidateQueries({ queryKey: ["trending"] });
    qc.invalidateQueries({ queryKey: ["search"] });
    qc.invalidateQueries({ queryKey: ["admin-songs"] });
    setBusy(false);
    setRows((cur) => {
      const failed = cur.filter((r) => r.status === "error").length;
      setMessage(failed ? `Selesai dengan ${failed} lagu gagal. Perbaiki lalu klik unggah lagi.` : "Semua lagu berhasil diunggah.");
      return cur;
    });
  }

  const done = rows.filter((r) => r.status === "done").length;
  const remaining = rows.length - done;

  return (
    <section className="mt-6">
      <h2 className="font-display text-xl font-bold">Unggah lagu</h2>
      <p className="mt-1 text-sm text-warmgray">
        Pilih satu atau banyak file sekaligus. Unggah hanya lagu yang kamu miliki atau berlisensi untuk dipakai.
      </p>

      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          addFiles(e.dataTransfer.files);
        }}
        className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed bd-strong bg-graphite/60 px-6 py-8 text-center transition-colors hover:bg-graphite"
      >
        <span className="text-sm font-medium">Pilih file audio atau seret ke sini</span>
        <span className="mt-1 text-xs text-warmgray">MP3 dan format audio lain, maks. 60 MB per file, hingga {MAX_FILES} file</span>
        <input
          type="file"
          accept="audio/*"
          multiple
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {rows.length > 0 && (
        <>
          <div className="mt-5 grid gap-4 rounded-2xl border bd bg-graphite p-4 sm:grid-cols-2">
            <div>
              <span className="text-xs text-warmgray">Artis untuk semua lagu</span>
              <div className="mt-1 flex items-start gap-2">
                <ArtistInput value={globalArtists} onChange={changeGlobalArtists} disabled={busy} className="flex-1" />
                <Button variant="outline" onClick={applyToAll} disabled={busy} className="shrink-0 px-4">
                  Terapkan
                </Button>
              </div>
              <p className="mt-1 text-[11px] text-warmgray/70">
                Untuk duet, tambahkan beberapa artis. Artis tiap baris tetap bisa diubah sendiri di bawah.
              </p>
            </div>
            <label className="block text-xs">
              <span className="text-warmgray">Cover untuk semua lagu (opsional, maks. 5 MB)</span>
              <input type="file" accept="image/*" disabled={busy} onChange={(e) => onPickCover(e.target.files?.[0] ?? null)} className={fileInput} />
            </label>
            <label className="block text-xs sm:col-span-2">
              <span className="text-warmgray">Album untuk semua lagu (opsional)</span>
              <Input value={album} onChange={(e) => setAlbum(e.target.value)} disabled={busy} placeholder="Nama album" className="mt-1 h-9" />
            </label>
          </div>

          <div className="list-card mt-4">
            {rows.map((r, i) => (
              <div key={r.id} className="flex items-start gap-3 px-4 py-3">
                <span className="mt-2.5 w-5 text-center font-mono text-xs text-warmgray/65">{i + 1}</span>
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="truncate font-mono text-[10.5px] text-warmgray/70">{r.file.name}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input
                      value={r.title}
                      onChange={(e) => patchRow(r.id, { title: e.target.value })}
                      placeholder="Judul"
                      disabled={busy || r.status === "done"}
                      className="h-9"
                    />
                    <ArtistInput
                      value={r.artists}
                      onChange={(v) => patchRow(r.id, { artists: v, touched: true })}
                      disabled={busy || r.status === "done"}
                      placeholder="Artis"
                    />
                  </div>
                  <p
                    className={cn(
                      "text-xs",
                      r.status === "done" ? "text-ivory" : r.status === "error" ? "text-warmgray" : "text-warmgray/70"
                    )}
                  >
                    {r.status === "pending" && "Menunggu"}
                    {r.status === "uploading" && "Mengunggah…"}
                    {r.status === "done" && "Selesai ✓"}
                    {r.status === "error" && `Gagal: ${r.error}`}
                  </p>
                </div>
                <button
                  onClick={() => setRows((prev) => prev.filter((x) => x.id !== r.id))}
                  disabled={busy || r.status === "uploading"}
                  aria-label={`Hapus ${r.file.name} dari daftar`}
                  className="mt-2 p-1 text-warmgray hover:text-ivory disabled:opacity-40"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={submit} disabled={busy || remaining === 0}>
              {busy ? `Mengunggah… (${done}/${rows.length})` : `Unggah ${remaining} lagu`}
            </Button>
            {done > 0 && !busy && (
              <Button variant="ghost" onClick={() => setRows((prev) => prev.filter((r) => r.status !== "done"))}>
                Bersihkan yang selesai
              </Button>
            )}
            {busy && <span className="text-xs text-warmgray">Jangan tutup halaman ini sampai selesai.</span>}
          </div>
        </>
      )}

      {message && <p className="mt-3 text-sm text-warmgray">{message}</p>}
    </section>
  );
}