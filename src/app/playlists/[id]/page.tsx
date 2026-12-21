"use client";

import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { usePlaylists } from "@/hooks/use-playlists";
import { useUI } from "@/store/ui";
import { CollectionView } from "@/components/collection-view";
import type { Track } from "@/types/track";

export default function PlaylistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, playlists, isLoading, remove, toggleTrack } = usePlaylists();
  const toast = useUI((s) => s.toast);
  const [confirming, setConfirming] = useState(false);
  const pl = playlists.find((p) => p.id === id);

  if (isLoading) return <p className="text-sm text-warmgray">Loading…</p>;

  if (!user || !pl) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-warmgray">{user ? "Playlist not found." : "Sign in to see your playlists."}</p>
        <Link href={user ? "/playlists" : "/login"} className="text-sm text-ivory underline">
          {user ? "Back to playlists" : "Sign in"}
        </Link>
      </div>
    );
  }

  async function onDelete() {
    try {
      await remove(pl!.id);
      toast(`Playlist "${pl!.name}" deleted`);
      router.push("/playlists");
    } catch {
      toast("Couldn't delete the playlist");
    }
  }

  async function onRemoveTrack(t: Track) {
    try {
      await toggleTrack(pl!.id, t);
      toast(`Removed from "${pl!.name}"`);
    } catch {
      toast("Couldn't update the playlist");
    }
  }

  return (
    <CollectionView
      kind="Playlist"
      title={pl.name}
      tracks={pl.tracks}
      backHref="/playlists"
      backLabel="Playlists"
      onRemove={onRemoveTrack}
      actions={
        confirming ? (
          <span className="flex items-center gap-2 text-xs text-warmgray">
            Delete this playlist?
            <button onClick={onDelete} className="rounded-full bg-ivory px-3.5 py-1.5 font-semibold text-obsidian hover:opacity-90">
              Yes
            </button>
            <button onClick={() => setConfirming(false)} className="rounded-full border bd px-3.5 py-1.5 hover:text-ivory">
              Cancel
            </button>
          </span>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="inline-flex items-center gap-1.5 rounded-full border bd px-4 py-2.5 text-[13px] text-warmgray transition-colors hover:text-ivory"
          >
            <Trash2 size={14} /> Delete
          </button>
        )
      }
    />
  );
}