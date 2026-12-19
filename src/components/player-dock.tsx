"use client";

import { ListMusic, Maximize2, Volume2, VolumeX } from "lucide-react";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { useUI } from "@/store/ui";
import { formatTime } from "@/lib/utils";
import { Cover } from "./cover";
import { LikeButton, ScrubBar, Transport } from "./player-controls";
import { SourceBadges } from "./source-badges";
import { AddToPlaylist } from "./add-to-playlist";

export function PlayerDock() {
  const track = usePlayer(selectCurrentTrack);
  const { progress, duration, volume, isMuted, toggleMute, setVolume } = usePlayer();
  const { setVinylOpen, setRightOpen } = useUI();
  const vol = isMuted ? 0 : volume;

  return (
    <footer
      className="relative z-[60] flex h-[74px] shrink-0 items-center justify-between gap-4 border-t bd px-4 sm:px-6"
      style={{ background: "var(--dock-bg)" }}
    >
      <div className="flex w-[200px] min-w-0 shrink-0 items-center gap-3 sm:w-[230px]">
        <button
          onClick={() => track && setVinylOpen(true)}
          className="h-[46px] w-[46px] shrink-0 overflow-hidden rounded-lg border bd bg-graphite transition-opacity hover:opacity-90"
          aria-label="Open fullscreen player"
        >
          {track && <Cover src={track.artwork} seed={track.id} />}
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-semibold">{track?.title ?? "Nothing playing"}</p>
          <p className="truncate text-[11.5px] text-warmgray">{track?.artist ?? "Pick a song to start"}</p>
          {track && (
            <div className="mt-0.5 hidden md:block">
              <SourceBadges sources={track.sources} />
            </div>
          )}
        </div>
        <LikeButton track={track} className="hidden sm:inline-flex" />
        <AddToPlaylist track={track} className="hidden sm:inline-flex" />
      </div>

      <div className="flex min-w-0 max-w-[720px] flex-1 items-center justify-center gap-3 sm:gap-5">
        <div className="hidden max-w-[200px] flex-1 md:block">
          <ScrubBar showTimes={false} />
        </div>
        <Transport compact />
        <span className="hidden w-[82px] shrink-0 text-center font-mono text-[11px] tabular-nums text-warmgray/80 lg:inline">
          {formatTime(progress)} / {formatTime(duration)}
        </span>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-2.5">
        <div className="hidden items-center gap-1.5 sm:flex">
          <button onClick={toggleMute} className="p-1.5 text-warmgray transition-colors hover:text-ivory" aria-label="Mute">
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
        <button onClick={() => setRightOpen(true)} className="p-1.5 text-warmgray transition-colors hover:text-ivory xl:hidden" aria-label="Open queue">
          <ListMusic size={16} />
        </button>
        <button
          onClick={() => track && setVinylOpen(true)}
          className="p-1.5 text-warmgray transition-colors hover:text-ivory"
          aria-label="Fullscreen player"
        >
          <Maximize2 size={16} />
        </button>
      </div>
    </footer>
  );
}