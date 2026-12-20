"use client";

import { Pause, Play } from "lucide-react";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { cn, formatTime } from "@/lib/utils";
import type { Track } from "@/types/track";
import { Cover } from "./cover";
import { LikeButton } from "./player-controls";
import { SourceBadges } from "./source-badges";
import { AddToPlaylist } from "./add-to-playlist";
import { QueueActions } from "./queue-actions";

export function TrackRow({ tracks, index }: { tracks: Track[]; index: number }) {
  const track = tracks[index];
  const current = usePlayer(selectCurrentTrack);
  const isPlaying = usePlayer((s) => s.isPlaying);
  const playQueue = usePlayer((s) => s.playQueue);
  const toggle = usePlayer((s) => s.toggle);
  const active = current?.id === track.id;
  const playing = active && isPlaying;

  return (
    <div className={cn("group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-forest/55", active && "bg-pine/40")}>
      <span className="w-5 text-center font-mono text-xs text-warmgray/65">{index + 1}</span>
      <button
        onClick={() => (active ? toggle() : playQueue(tracks, index))}
        aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
        className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border bd"
      >
        <Cover src={track.artwork} seed={track.id} />
        <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition-opacity group-hover:opacity-100">
          {playing ? <Pause size={16} fill="white" /> : <Play size={16} fill="white" />}
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-sm font-medium", active && "text-ivory")}>{track.title}</p>
        <div className="mt-0.5 flex items-center gap-2">
          <p className="truncate text-xs text-warmgray">{track.artist}</p>
          <SourceBadges sources={track.sources} />
        </div>
      </div>
      <QueueActions
        track={track}
        className="sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:focus-within:opacity-100"
      />
      <LikeButton track={track} />
      <AddToPlaylist track={track} />
      <span className="w-10 text-right font-mono text-xs text-warmgray">{formatTime(track.duration)}</span>
    </div>
  );
}