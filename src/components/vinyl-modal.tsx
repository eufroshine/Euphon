"use client";

import { useEffect } from "react";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { useUI } from "@/store/ui";
import { cn } from "@/lib/utils";
import { Cover } from "./cover";
import { LikeButton, ScrubBar, Transport } from "./player-controls";
import { SourceBadges } from "./source-badges";
import { AddToPlaylist } from "./add-to-playlist";

export function VinylModal() {
  const { vinylOpen, setVinylOpen } = useUI();
  const track = usePlayer(selectCurrentTrack);
  const isPlaying = usePlayer((s) => s.isPlaying);

  useEffect(() => {
    if (!vinylOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setVinylOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [vinylOpen, setVinylOpen]);

  if (!vinylOpen || !track) return null;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col" style={{ background: "var(--overlay-bg)" }}>
      <div className="flex items-center justify-between border-b bd px-6 py-5 sm:px-10">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-sage">Now Playing — Vinyl</span>
        <button
          onClick={() => setVinylOpen(false)}
          className="flex items-center gap-2 rounded-full border bd-strong bg-graphite px-4 py-2 text-xs font-medium transition-colors hover:bg-forest"
        >
          Close <span className="font-mono text-[10px] text-warmgray">ESC</span>
        </button>
      </div>

      <div className="thin-scroll flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8">
        <div className="relative flex h-64 w-64 items-center justify-center rounded-full border bd-strong bg-obsidian p-3 shadow-2xl sm:h-80 sm:w-80">
          <div
            className={cn("relative flex h-full w-full items-center justify-center rounded-full vinyl-spin")}
            style={{
              animationPlayState: isPlaying ? "running" : "paused",
              background: "repeating-radial-gradient(circle at center, #171817 0px, #171817 3px, #222623 4px, #171817 5px)",
            }}
          >
            <div className="h-28 w-28 overflow-hidden rounded-full border-2 bd-strong shadow-inner sm:h-32 sm:w-32">
              <Cover src={track.artwork} seed={track.id} />
            </div>
          </div>
          <div className="pointer-events-none absolute flex h-7 w-7 items-center justify-center rounded-full border border-warmgray bg-obsidian">
            <div className="h-2 w-2 rounded-full bg-ivory" />
          </div>
        </div>

        <div className="mt-8 w-full max-w-xs text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight">{track.title}</h2>
          <p className="mt-0.5 text-sm text-warmgray">{track.artist}</p>
          <div className="mt-2 flex items-center justify-center gap-2">
            <SourceBadges sources={track.sources} />
            <LikeButton track={track} />
            <AddToPlaylist track={track} />
          </div>
          <div className="mt-4">
            <ScrubBar />
          </div>
          <div className="mt-4 flex justify-center">
            <Transport big />
          </div>
        </div>
      </div>
    </div>
  );
}