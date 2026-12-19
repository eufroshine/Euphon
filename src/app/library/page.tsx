"use client";

import Link from "next/link";
import { useLikes } from "@/hooks/use-likes";
import { TrackRow } from "@/components/track-row";
import { Button } from "@/components/ui/button";

export default function LibraryPage() {
  const { user, likes, isLoading } = useLikes();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight">Lagu Disukai</h1>

      {!user ? (
        <div className="mt-6">
          <p className="text-sm text-muted">Masuk untuk menyimpan lagu favoritmu.</p>
          <Button asChild className="mt-4">
            <Link href="/login">Masuk</Link>
          </Button>
        </div>
      ) : isLoading ? (
        <p className="mt-6 text-sm text-muted">Memuat…</p>
      ) : likes.length === 0 ? (
        <p className="mt-6 text-sm text-muted">
          Belum ada lagu. Ketuk ikon hati pada lagu untuk menyimpannya di sini.
        </p>
      ) : (
        <div className="mt-6 space-y-1">
          {likes.map((t, i) => (
            <TrackRow key={t.id} tracks={likes} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
