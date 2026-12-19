"use client";

import { Heart, Pause, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { useLikes } from "@/hooks/use-likes";
import { cn, formatTime } from "@/lib/utils";
import type { Track } from "@/types/track";
import { Cover } from "./cover";
import { SourceBadges } from "./source-badges";

export function TrackRow({ tracks, index }: { tracks: Track[]; index: number }) {
  const track = tracks[index];
  const router = useRouter();
  const current = usePlayer(selectCurrentTrack);
  const { isPlaying, playQueue, toggle } = usePlayer();
  const { user, isLiked, toggle: toggleLike } = useLikes();

  const active = current?.id === track.id;
  const onPlay = () => (active ? toggle() : playQueue(tracks, index));

  return (
    <div
      className={cn(
        "group flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-raised",
        active && "bg-raised"
      )}
    >
      <button
        onClick={onPlay}
        aria-label={active && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`}
        className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Cover src={track.artwork} />
        <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100">
          {active && isPlaying ? <Pause size={18} fill="white" /> : <Play size={18} fill="white" />}
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-sm font-medium", active && "text-accent")}>{track.title}</p>
        <div className="mt-0.5 flex items-center gap-2">
          <p className="truncate text-xs text-muted">{track.artist}</p>
          <SourceBadges sources={track.sources} />
        </div>
      </div>

      <button
        onClick={() => (user ? toggleLike(track) : router.push("/login"))}
        aria-label={isLiked(track.id) ? "Hapus dari Lagu Disukai" : "Tambah ke Lagu Disukai"}
        className="rounded-full p-2 text-muted hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Heart size={16} className={cn(isLiked(track.id) && "fill-accent text-accent")} />
      </button>
      <span className="w-10 text-right text-xs tabular-nums text-muted">{formatTime(track.duration)}</span>
    </div>
  );
}