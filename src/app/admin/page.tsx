"use client";

import { useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/use-user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SongManager } from "@/components/admin/song-manager";
import { getDuration, uploadFile } from "@/lib/upload-client";

const fileInput =
  "mt-1 block w-full text-sm text-warmgray file:mr-3 file:rounded-full file:border-0 file:bg-elev file:px-4 file:py-2 file:text-sm file:text-ivory";

export default function AdminPage() {
  const { data: user, isLoading } = useUser();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [audio, setAudio] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit() {
    if (!audio || !user) return;
    setBusy(true);
    setMessage(null);

    try {
      const [duration, audioKey, coverKey] = await Promise.all([
        getDuration(audio),
        uploadFile(audio, "audio"),
        cover ? uploadFile(cover, "cover") : Promise.resolve(null),
      ]);

      // Yang disimpan adalah object key, bukan URL publik
      const { error } = await createClient().from("songs").insert({
        title: title.trim(),
        artist: artist.trim(),
        audio_url: audioKey,
        cover_url: coverKey,
        duration,
        uploaded_by: user.id,
      });
      if (error) throw new Error(error.message);

      qc.invalidateQueries({ queryKey: ["trending"] });
      qc.invalidateQueries({ queryKey: ["admin-songs"] });
      setMessage(`“${title}” berhasil diunggah.`);
      setTitle("");
      setArtist("");
      setAudio(null);
      setCover(null);
    } catch (e) {
      console.error("UPLOAD ERROR:", e);
      setMessage(e instanceof Error ? e.message : "Terjadi kesalahan saat mengunggah.");
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) return <p className="text-sm text-warmgray">Memuat…</p>;

  if (!user) {
    return (
      <div className="mx-auto max-w-md">
        <h1 className="font-display text-2xl font-bold">Admin</h1>
        <p className="mt-2 text-sm text-warmgray">Masuk dengan akun admin untuk melanjutkan.</p>
        <Button asChild className="mt-4">
          <Link href="/login">Masuk</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl pb-8">
      <h1 className="font-display text-2xl font-bold">Admin</h1>

      <section className="mt-6 max-w-md">
        <h2 className="font-display text-xl font-bold">Unggah lagu</h2>
        <p className="mt-1 text-sm text-warmgray">Unggah hanya lagu yang kamu miliki atau berlisensi untuk dipakai.</p>

        <div className="mt-5 space-y-4">
          <Input placeholder="Judul lagu" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input placeholder="Nama artis" value={artist} onChange={(e) => setArtist(e.target.value)} />

          <label className="block text-sm">
            <span className="text-warmgray">File audio (MP3, maks. 60 MB)</span>
            <input type="file" accept="audio/*" onChange={(e) => setAudio(e.target.files?.[0] ?? null)} className={fileInput} />
          </label>

          <label className="block text-sm">
            <span className="text-warmgray">Cover (opsional, maks. 5 MB)</span>
            <input type="file" accept="image/*" onChange={(e) => setCover(e.target.files?.[0] ?? null)} className={fileInput} />
          </label>

          <Button className="w-full" onClick={submit} disabled={busy || !audio || !title.trim() || !artist.trim()}>
            {busy ? "Mengunggah…" : "Unggah lagu"}
          </Button>
          {message && <p className="text-sm text-warmgray">{message}</p>}
        </div>
      </section>

      <SongManager />
    </div>
  );
}