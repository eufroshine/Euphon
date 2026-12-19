
"use client";

import { useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/use-user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

async function uploadFile(
  file: File,
  kind: "audio" | "cover"
): Promise<string> {
  // 1. Meminta presigned URL dari Next.js
  const res = await fetch("/api/upload/presign", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      kind,
      size: file.size,
    }),
  });

  const json = await res.json();

  if (!res.ok) {
    throw new Error(
      json.error ?? "Gagal menyiapkan upload."
    );
  }

  // 2. Upload langsung ke Backblaze B2
  const put = await fetch(json.uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type,
    },
    body: file,
  });

  if (!put.ok) {
    throw new Error(
      `Upload ke Backblaze gagal. HTTP ${put.status}`
    );
  }

  // 3. Simpan object key, bukan URL publik
  return json.key as string;
}

function getDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const url = URL.createObjectURL(file);

    audio.preload = "metadata";
    audio.src = url;

    audio.onloadedmetadata = () => {
      resolve(Math.round(audio.duration) || 0);
      URL.revokeObjectURL(url);
    };

    audio.onerror = () => {
      resolve(0);
      URL.revokeObjectURL(url);
    };
  });
}

export default function UploadPage() {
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
      const [duration, audioKey, coverKey] =
        await Promise.all([
          getDuration(audio),
          uploadFile(audio, "audio"),
          cover
            ? uploadFile(cover, "cover")
            : Promise.resolve(null),
        ]);

      const { error } = await createClient()
        .from("songs")
        .insert({
          title: title.trim(),
          artist: artist.trim(),
          audio_url: audioKey,
          cover_url: coverKey,
          duration,
          uploaded_by: user.id,
        });

      if (error) {
        throw new Error(error.message);
      }

      await qc.invalidateQueries({
        queryKey: ["trending"],
      });

      setMessage(`"${title}" berhasil diunggah.`);

      setTitle("");
      setArtist("");
      setAudio(null);
      setCover(null);
    } catch (e) {
      console.error("UPLOAD ERROR:", e);

      setMessage(
        e instanceof Error
          ? e.message
          : "Terjadi kesalahan saat mengunggah."
      );
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) {
    return (
      <p className="text-sm text-muted">
        Memuat…
      </p>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-bold tracking-tight">
          Unggah lagu
        </h1>

        <p className="mt-2 text-sm text-muted">
          Masuk dengan akun admin untuk mengunggah lagu.
        </p>

        <Button asChild className="mt-4">
          <Link href="/login">Masuk</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold tracking-tight">
        Unggah lagu
      </h1>

      <p className="mt-1 text-sm text-muted">
        Unggah hanya lagu yang kamu miliki atau
        berlisensi untuk dipakai.
      </p>

      <div className="mt-6 space-y-4">
        <Input
          placeholder="Judul lagu"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <Input
          placeholder="Nama artis"
          value={artist}
          onChange={(e) => setArtist(e.target.value)}
        />

        <label className="block text-sm">
          <span className="text-muted">
            File audio (MP3, maks. 60 MB)
          </span>

          <input
            type="file"
            accept="audio/*"
            onChange={(e) =>
              setAudio(e.target.files?.[0] ?? null)
            }
            className="mt-1 block w-full text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-raised file:px-4 file:py-2 file:text-sm file:text-white"
          />
        </label>

        <label className="block text-sm">
          <span className="text-muted">
            Cover (opsional, maks. 5 MB)
          </span>

          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setCover(e.target.files?.[0] ?? null)
            }
            className="mt-1 block w-full text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-raised file:px-4 file:py-2 file:text-sm file:text-white"
          />
        </label>

        <Button
          className="w-full"
          onClick={submit}
          disabled={
            busy ||
            !audio ||
            !title.trim() ||
            !artist.trim()
          }
        >
          {busy ? "Mengunggah…" : "Unggah lagu"}
        </Button>

        {message && (
          <p className="text-sm text-muted">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
