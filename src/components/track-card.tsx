"use client";

import { Pause, Play } from "lucide-react";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import type { Track } from "@/types/track";
import { Cover } from "./cover";
import { SourceBadges } from "./source-badges";

export function TrackCard({ tracks, index }: { tracks: Track[]; index: number }) {
  const track = tracks[index];
  const current = usePlayer(selectCurrentTrack);
  const { isPlaying, playQueue, toggle } = usePlayer();
  const active = current?.id === track.id;

  return (
    <button
      onClick={() => (active ? toggle() : playQueue(tracks, index))}
      className="group rounded-xl bg-surface p-3 text-left transition-colors hover:bg-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
    >
      <div className="relative aspect-square overflow-hidden rounded-lg">
        <Cover src={track.artwork} />
        <span className="absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full bg-accent text-base opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          {active && isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
        </span>
      </div>
      <p className="mt-3 truncate text-sm font-medium">{track.title}</p>
      <p className="truncate text-xs text-muted">{track.artist}</p>
      <div className="mt-2">
        <SourceBadges sources={track.sources} />
      </div>
    </button>
  );
}