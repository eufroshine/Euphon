
"use client";

import { ListMusic, Maximize2, Volume2, VolumeX } from "lucide-react";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { useUI } from "@/store/ui";
import { formatTime } from "@/lib/utils";
import { AddToPlaylist } from "./add-to-playlist";
import { Cover } from "./cover";
import { LikeButton, ScrubBar, Transport } from "./player-controls";
import { SourceBadges } from "./source-badges";

export function PlayerDock() {
  const track = usePlayer(selectCurrentTrack);

  const {
    progress,
    duration,
    volume,
    isMuted,
    toggleMute,
    setVolume,
  } = usePlayer();

  const { setVinylOpen, setRightOpen } = useUI();

  const vol = isMuted ? 0 : volume;
  const pct = duration ? Math.min(100, (progress / duration) * 100) : 0;

  return (
    <footer
      className="relative z-[60] flex h-[74px] shrink-0 items-center justify-between gap-3 border-t bd px-3 sm:gap-4 sm:px-6"
      style={{ background: "var(--dock-bg)" }}
    >
      {/* Progress bar for small screens */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-warmgray/15 md:hidden">
        <div
          className="h-full bg-ivory"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Left: Cover and track information */}
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:w-[230px] sm:flex-none">
        <button
          onClick={() => track && setVinylOpen(true)}
          className="h-[46px] w-[46px] shrink-0 overflow-hidden rounded-lg border bd bg-graphite transition-opacity hover:opacity-90"
          aria-label="Open fullscreen player"
        >
          {track && <Cover src={track.artwork} seed={track.id} />}
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-semibold">
            {track?.title ?? "Nothing playing"}
          </p>

          <p className="truncate text-[11.5px] text-warmgray">
            {track?.artist ?? "Pick a song to start"}
          </p>

          {track && (
            <div className="mt-0.5 hidden md:block">
              <SourceBadges sources={track.sources} />
            </div>
          )}
        </div>

        <LikeButton track={track} className="hidden sm:inline-flex" />
        <AddToPlaylist track={track} className="hidden sm:inline-flex" />
      </div>

      {/* Center: Playback controls */}
      <div className="flex shrink-0 items-center gap-2 sm:min-w-0 sm:max-w-[720px] sm:flex-1 sm:justify-center sm:gap-5">
        <div className="hidden max-w-[200px] flex-1 md:block">
          <ScrubBar showTimes={false} />
        </div>

        <Transport compact />

        <span className="hidden w-[82px] shrink-0 text-center font-mono text-[11px] tabular-nums text-warmgray/80 lg:inline">
          {formatTime(progress)} / {formatTime(duration)}
        </span>
      </div>

      {/* Right: Volume, queue and fullscreen */}
      <div className="flex shrink-0 items-center justify-end gap-0.5 sm:gap-2.5">
        <div className="hidden items-center gap-1.5 sm:flex">
          <button
            onClick={toggleMute}
            className="p-1.5 text-warmgray transition-colors hover:text-ivory"
            aria-label={vol === 0 ? "Unmute" : "Mute"}
          >
            {vol === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={vol}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="euphon-range !w-[76px]"
            style={{ "--pct": `${vol * 100}%` } as React.CSSProperties}
            aria-label="Volume"
          />
        </div>

        <button
          onClick={() => setRightOpen(true)}
          className="p-2 text-warmgray transition-colors hover:text-ivory xl:hidden"
          aria-label="Open queue"
        >
          <ListMusic size={18} />
        </button>

        <button
          onClick={() => track && setVinylOpen(true)}
          className="hidden p-1.5 text-warmgray transition-colors hover:text-ivory sm:inline-flex"
          aria-label="Fullscreen player"
        >
          <Maximize2 size={16} />
        </button>
      </div>
    </footer>
  );
}
