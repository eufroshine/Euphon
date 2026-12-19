"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { usePlaylists } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { TrackRow } from "@/components/track-row";

export default function PlaylistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const pl = usePlaylists((s) => s.playlists.find((p) => p.id === id));
  const remove = usePlaylists((s) => s.remove);
  const playQueue = usePlayer((s) => s.playQueue);
  const toast = useUI((s) => s.toast);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = usePlaylists.persist.onFinishHydration(() => setReady(true));
    if (usePlaylists.persist.hasHydrated()) setReady(true);
    return unsub;
  }, []);

  if (!ready) return <p className="text-sm text-warmgray">Loading…</p>;

  if (!pl) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-warmgray">Playlist not found.</p>
        <Link href="/playlists" className="text-sm text-ivory underline">Back to playlists</Link>
      </div>
    );
  }

  return (
    <div className="view-enter space-y-6 pb-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/playlists" className="font-mono text-[11px] text-warmgray hover:text-ivory">← Playlists</Link>
          <h1 className="mt-2 font-display text-2xl font-bold">{pl.name}</h1>
          <p className="mt-1 text-xs text-warmgray">{pl.tracks.length} tracks</p>
        </div>
        <div className="flex items-center gap-2">
          {pl.tracks.length > 0 && (
            <button onClick={() => playQueue(pl.tracks, 0)} className="rounded-full bg-ivory px-4 py-2 text-xs font-semibold text-obsidian hover:opacity-90">
              Play
            </button>
          )}
          <button
            onClick={() => {
              remove(pl.id);
              toast(`Playlist "${pl.name}" deleted`);
              router.push("/playlists");
            }}
            className="rounded-full border bd px-4 py-2 text-xs text-warmgray hover:text-ivory"
          >
            Delete
          </button>
        </div>
      </div>

      {pl.tracks.length === 0 ? (
        <div className="list-card p-12 text-center text-sm text-warmgray">
          This playlist is empty. Use the playlist icon on any song to add it here.
        </div>
      ) : (
        <div className="list-card">
          {pl.tracks.map((_, i) => (
            <TrackRow key={pl.tracks[i].id} tracks={pl.tracks} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}