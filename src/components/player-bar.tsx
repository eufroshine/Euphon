"use client";

import { Pause, Play, SkipBack, SkipForward, Volume2 } from "lucide-react";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { formatTime } from "@/lib/utils";
import { Button } from "./ui/button";
import { Cover } from "./cover";
import { SourceBadges } from "./source-badges";

export function PlayerBar() {
  const track = usePlayer(selectCurrentTrack);
  const { isPlaying, progress, duration, volume, toggle, next, prev, seek, setVolume } = usePlayer();

  return (
    <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto grid h-20 max-w-screen-2xl grid-cols-[1fr_auto] items-center gap-4 px-4 md:grid-cols-[1fr_2fr_1fr]">
        <div className="flex min-w-0 items-center gap-3">
          {track ? (
            <>
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md">
                <Cover src={track.artwork} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{track.title}</p>
                <p className="truncate text-xs text-muted">{track.artist}</p>
                <div className="mt-1"><SourceBadges sources={track.sources} /></div>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted">Pilih lagu untuk mulai mendengarkan</p>
          )}
        </div>

        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={prev} disabled={!track} aria-label="Lagu sebelumnya">
              <SkipBack size={18} />
            </Button>
            <Button size="icon" onClick={toggle} disabled={!track} aria-label={isPlaying ? "Jeda" : "Putar"}>
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={next} disabled={!track} aria-label="Lagu berikutnya">
              <SkipForward size={18} />
            </Button>
          </div>
          <div className="hidden w-full max-w-xl items-center gap-2 md:flex">
            <span className="w-10 text-right text-xs tabular-nums text-muted">{formatTime(progress)}</span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={1}
              value={progress}
              onChange={(e) => seek(Number(e.target.value))}
              disabled={!track}
              aria-label="Posisi lagu"
              className="h-1 flex-1 cursor-pointer accent-accent"
            />
            <span className="w-10 text-xs tabular-nums text-muted">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="hidden items-center justify-end gap-2 md:flex">
          <Volume2 size={18} className="text-muted" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume"
            className="h-1 w-28 cursor-pointer accent-accent"
          />
        </div>
      </div>
    </footer>
  );
}