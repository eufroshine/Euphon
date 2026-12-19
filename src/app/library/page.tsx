"use client";

import Link from "next/link";
import { useLikes } from "@/hooks/use-likes";
import { usePlayer } from "@/store/player";
import { TrackRow } from "@/components/track-row";

export default function LibraryPage() {
  const { user, likes, isLoading } = useLikes();
  const playQueue = usePlayer((s) => s.playQueue);

  return (
    <div className="view-enter space-y-6 pb-4">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Your Library</h1>
          <p className="mt-1 text-xs text-warmgray">{user ? `${likes.length} Liked Songs` : "Sign in to see your liked songs"}</p>
        </div>
        {likes.length > 0 && (
          <button onClick={() => playQueue(likes, 0)} className="rounded-full bg-ivory px-4 py-2 text-xs font-semibold text-obsidian hover:opacity-90">
            Play Liked
          </button>
        )}
      </div>

      {!user ? (
        <div className="list-card p-10 text-center text-sm text-warmgray">
          <Link href="/login" className="text-ivory underline">Sign in</Link> to save the songs you love.
        </div>
      ) : isLoading ? (
        <p className="text-sm text-warmgray">Loading…</p>
      ) : likes.length === 0 ? (
        <div className="list-card p-12 text-center text-sm text-warmgray">
          You haven&apos;t liked any songs yet. Tap the heart on any track to save it here.
        </div>
      ) : (
        <div className="list-card">
          {likes.map((t, i) => (
            <TrackRow key={t.id} tracks={likes} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}