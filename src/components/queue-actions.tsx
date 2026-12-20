"use client";

import { ListEnd, ListStart } from "lucide-react";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { cn } from "@/lib/utils";
import type { Track } from "@/types/track";

export function QueueActions({ track, className }: { track: Track; className?: string }) {
  const enqueue = usePlayer((s) => s.enqueue);
  const playNext = usePlayer((s) => s.playNext);
  const toast = useUI((s) => s.toast);

  const btn = "p-1.5 text-warmgray transition-colors hover:text-ivory";

  return (
    <div className={cn("flex items-center", className)}>
      <button
        onClick={() => {
          const empty = usePlayer.getState().queue.length === 0;
          playNext(track);
          toast(empty ? "Now playing" : "Will play next");
        }}
        aria-label="Play next"
        title="Play next"
        className={btn}
      >
        <ListStart size={16} />
      </button>
      <button
        onClick={() => {
          const empty = usePlayer.getState().queue.length === 0;
          enqueue(track);
          toast(empty ? "Now playing" : "Added to queue");
        }}
        aria-label="Add to queue"
        title="Add to queue"
        className={btn}
      >
        <ListEnd size={16} />
      </button>
    </div>
  );
}