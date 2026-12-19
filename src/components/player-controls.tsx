"use client";

import { useRouter } from "next/navigation";
import { Heart, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from "lucide-react";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { useUI } from "@/store/ui";
import { useLikes } from "@/hooks/use-likes";
import { cn, formatTime } from "@/lib/utils";
import type { Track } from "@/types/track";

export function LikeButton({ track, className }: { track: Track | null; className?: string }) {
  const router = useRouter();
  const toast = useUI((s) => s.toast);
  const { user, isLiked, toggle } = useLikes();
  if (!track) return null;
  const liked = isLiked(track.id);

  function onClick() {
    if (!user) {
      toast("Sign in to like songs");
      router.push("/login");
      return;
    }
    toggle(track!);
    toast(liked ? "Removed from Liked Songs" : "Added to Liked Songs");
  }

  return (
    <button
      onClick={onClick}
      aria-label={liked ? "Remove from Liked Songs" : "Add to Liked Songs"}
      className={cn("shrink-0 p-1.5 transition-colors", liked ? "text-ivory" : "text-warmgray hover:text-ivory", className)}
    >
      <Heart size={16} fill={liked ? "currentColor" : "none"} />
    </button>
  );
}

export function ScrubBar({ showTimes = true }: { showTimes?: boolean }) {
  const track = usePlayer(selectCurrentTrack);
  const { progress, duration, seek } = usePlayer();
  const pct = duration ? Math.min(100, (progress / duration) * 100) : 0;
  return (
    <div>
      <input
        type="range"
        min={0}
        max={100}
        step={0.1}
        value={pct}
        disabled={!track}
        onChange={(e) => seek((Number(e.target.value) / 100) * duration)}
        className="euphon-range"
        style={{ "--pct": `${pct}%` } as React.CSSProperties}
        aria-label="Seek"
      />
      {showTimes && (
        <div className="mt-0.5 flex justify-between font-mono text-[10.5px] tabular-nums text-warmgray/80">
          <span>{formatTime(progress)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      )}
    </div>
  );
}

export function Transport({ big = false, compact = false }: { big?: boolean; compact?: boolean }) {
  const track = usePlayer(selectCurrentTrack);
  const { isPlaying, shuffle, repeat, toggle, next, prev, toggleShuffle, cycleRepeat } = usePlayer();
  const side = compact ? "hidden sm:inline-flex" : "inline-flex";
  return (
    <div className="flex items-center gap-2 sm:gap-3.5">
      <button onClick={toggleShuffle} aria-label="Shuffle" className={cn(side, "p-1.5", shuffle ? "text-sage" : "text-warmgray hover:text-ivory")}>
        <Shuffle size={15} />
      </button>
      <button onClick={prev} disabled={!track} aria-label="Previous" className="p-1.5 text-ivory/85 hover:text-ivory disabled:opacity-40">
        <SkipBack size={big ? 22 : 18} fill="currentColor" />
      </button>
      <button
        onClick={toggle}
        disabled={!track}
        aria-label={isPlaying ? "Pause" : "Play"}
        className={cn(
          "flex items-center justify-center rounded-full bg-ivory text-obsidian transition-transform hover:scale-105 active:scale-95 disabled:opacity-50",
          big ? "h-14 w-14" : "h-10 w-10"
        )}
      >
        {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
      </button>
      <button onClick={next} disabled={!track} aria-label="Next" className="p-1.5 text-ivory/85 hover:text-ivory disabled:opacity-40">
        <SkipForward size={big ? 22 : 18} fill="currentColor" />
      </button>
      <button onClick={cycleRepeat} aria-label={`Repeat: ${repeat}`} className={cn(side, "p-1.5", repeat !== "off" ? "text-sage" : "text-warmgray hover:text-ivory")}>
        {repeat === "one" ? <Repeat1 size={15} /> : <Repeat size={15} />}
      </button>
    </div>
  );
}