"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { usePlaylists } from "@/hooks/use-playlists";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { Cover } from "@/components/cover";

export default function PlaylistsPage() {
  const { user, playlists, isLoading } = usePlaylists();
  const playQueue = usePlayer((s) => s.playQueue);
  const { setPlaylistModal, toast } = useUI();

  return (
    <div className="view-enter space-y-6 pb-4">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Playlists</h1>
          <p className="mt-1 text-xs text-warmgray">{user ? "Saved to your account" : "Sign in to keep playlists on your account"}</p>
        </div>
        <button onClick={() => setPlaylistModal(true)} className="rounded-full bg-ivory px-4 py-2 text-xs font-semibold text-obsidian hover:opacity-90">
          + Create Playlist
        </button>
      </div>

      {!user ? (
        <div className="list-card p-12 text-center text-sm text-warmgray">
          <Link href="/login" className="text-ivory underline">Sign in</Link> to create playlists.
        </div>
      ) : isLoading ? (
        <p className="text-sm text-warmgray">Loading…</p>
      ) : playlists.length === 0 ? (
        <div className="list-card p-12 text-center text-sm text-warmgray">
          No playlists yet. Create one here, or use the playlist icon on any song.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {playlists.map((pl) => (
            <div key={pl.id} className="mix-card group relative rounded-2xl border bd bg-graphite p-3.5">
              <div className="relative mb-3 aspect-square overflow-hidden rounded-xl border bd">
                <Cover src={pl.tracks.find((t) => t.artwork)?.artwork ?? null} seed={pl.id} />
                {pl.tracks.length > 0 && (
                  <button
                    onClick={() => {
                      playQueue(pl.tracks, 0);
                      toast(`Playing "${pl.name}"`);
                    }}
                    aria-label={`Play ${pl.name}`}
                    className="absolute bottom-2 right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-ivory text-obsidian opacity-0 shadow-lg transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <Play size={16} fill="currentColor" />
                  </button>
                )}
              </div>
              <Link
                href={`/playlists/${pl.id}`}
                className="block truncate text-sm font-semibold after:absolute after:inset-0 after:content-['']"
              >
                {pl.name}
              </Link>
              <p className="mt-0.5 text-[11px] text-warmgray/80">{pl.tracks.length} tracks</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}