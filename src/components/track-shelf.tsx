"use client";

import { Pause, Play } from "lucide-react";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import type { Track } from "@/types/track";
import { Cover } from "./cover";

export function TrackShelf({
  title,
  subtitle,
  tracks,
  action,
}: {
  title: string;
  subtitle?: string;
  tracks: Track[];
  action?: React.ReactNode;
}) {
  const current = usePlayer(selectCurrentTrack);
  const isPlaying = usePlayer((s) => s.isPlaying);
  const playQueue = usePlayer((s) => s.playQueue);
  const toggle = usePlayer((s) => s.toggle);

  return (
    <section>
      <div className="mb-3.5 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[19px] font-bold tracking-tight">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-warmgray/80">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="thin-scroll -mx-1 flex gap-3.5 overflow-x-auto px-1 pb-2">
        {tracks.map((t, i) => {
          const active = current?.id === t.id;
          return (
            <button
              key={t.id}
              onClick={() => (active ? toggle() : playQueue(tracks, i))}
              className="group w-[148px] shrink-0 rounded-xl bg-graphite p-2.5 text-left transition-colors hover:bg-[var(--card-hover)]"
            >
              <div className="relative aspect-square overflow-hidden rounded-lg">
                <Cover src={t.artwork} seed={t.id} />
                <span className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-ivory text-obsidian opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {active && isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                </span>
              </div>
              <p className="mt-2.5 truncate text-[12.5px] font-semibold">{t.title}</p>
              <p className="truncate text-[11px] text-warmgray/80">{t.artist}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}