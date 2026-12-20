"use client";

import Link from "next/link";
import { usePlaylists } from "@/hooks/use-playlists";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { Art } from "@/components/art";
import { Cover } from "@/components/cover";

const ART = ["mix_daily", "mix_chill", "mix_focus", "mix_anime", "mix_indie"];

export default function PlaylistsPage() {
  const { user, playlists, isLoading, remove } = usePlaylists();
  const playQueue = usePlayer((s) => s.playQueue);
  const { setPlaylistModal, toast } = useUI();

  async function onDelete(id: string) {
    try {
      await remove(id);
    } catch {
      toast("Couldn't delete the playlist");
    }
  }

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
          {playlists.map((pl, i) => (
            <div key={pl.id} className="mix-card rounded-2xl border bd bg-graphite p-3.5">
              <button
                onClick={() => {
                  if (!pl.tracks.length) return toast("This playlist is empty");
                  playQueue(pl.tracks, 0);
                  toast(`Playing "${pl.name}"`);
                }}
                aria-label={`Play ${pl.name}`}
                className="mb-3 block aspect-square w-full overflow-hidden rounded-xl border bd"
              >
                {pl.tracks[0]?.artwork ? <Cover src={pl.tracks[0].artwork} seed={pl.id} /> : <Art name={ART[i % ART.length]} />}
              </button>
              <Link href={`/playlists/${pl.id}`} className="block truncate text-sm font-semibold hover:underline">
                {pl.name}
              </Link>
              <p className="mt-0.5 text-[11px] text-warmgray/80">{pl.tracks.length} tracks</p>
              <button onClick={() => onDelete(pl.id)} className="mt-2 font-mono text-[10px] text-warmgray underline hover:text-ivory">
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}