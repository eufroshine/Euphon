"use client";

import { X } from "lucide-react";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { useUI } from "@/store/ui";
import { cn } from "@/lib/utils";
import { Cover } from "./cover";
import { LikeButton, ScrubBar, Transport } from "./player-controls";
import { SourceBadges } from "./source-badges";
import { AddToPlaylist } from "./add-to-playlist";

export function RightPanel() {
  const { rightOpen, setRightOpen, setVinylOpen } = useUI();
  const { queue, index, isPlaying, playQueue, removeFromQueue } = usePlayer();
  const track = usePlayer(selectCurrentTrack);

  return (
    <>
      {rightOpen && (
        <div className="fixed inset-0 z-40 bg-obsidian/70 backdrop-blur-sm xl:hidden" onClick={() => setRightOpen(false)} />
      )}
      <aside
        className={cn(
          "fixed bottom-[74px] right-0 top-[68px] z-50 flex w-[308px] shrink-0 flex-col overflow-hidden rounded-2xl border bd bg-graphite transition-transform duration-200 xl:static xl:h-full",
          rightOpen ? "translate-x-0" : "translate-x-full xl:translate-x-0"
        )}
      >
        <div className="shrink-0 p-5 pb-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[14px] font-semibold tracking-tight">Now Playing</h2>
            <button className="text-warmgray hover:text-ivory xl:hidden" onClick={() => setRightOpen(false)} aria-label="Close">
              <X size={16} />
            </button>
          </div>

          <div className="mb-5 flex items-center gap-3.5">
            <button
              onClick={() => track && setVinylOpen(true)}
              className="h-[76px] w-[76px] shrink-0 overflow-hidden rounded-xl border bd bg-obsidian transition-opacity hover:opacity-90"
              aria-label="Open fullscreen player"
            >
              {track && <Cover src={track.artwork} seed={track.id} />}
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold">{track?.title ?? "Nothing playing"}</p>
              <p className="mt-0.5 truncate text-[12.5px] text-warmgray">{track?.artist ?? "Pick a song to start"}</p>
              {track && (
                <div className="mt-1.5">
                  <SourceBadges sources={track.sources} />
                  {track.license && (
                    <p className="mt-1 font-mono text-[10px] text-warmgray/70">{track.license}</p>
                  )}
                </div>
              )}
            </div>
            <div className="flex shrink-0 flex-col items-center">
              <LikeButton track={track} />
              <AddToPlaylist track={track} />
            </div>
          </div>

          <div className="mb-4">
            <ScrubBar />
          </div>
          <div className="flex justify-center">
            <Transport />
          </div>
        </div>

        <div className="mx-5 border-t bd" />

        <div className="flex min-h-0 flex-1 flex-col px-4 pb-3 pt-3.5">
          <h3 className="mb-2.5 px-1 text-[14px] font-semibold tracking-tight">Queue</h3>
          <div className="thin-scroll flex-1 space-y-1 overflow-y-auto pr-0.5">
            {queue.length === 0 && <p className="px-1 text-xs text-warmgray/70">Your queue is empty.</p>}
            {queue.map((t, i) => {
              const active = i === index;
              return (
                <div
                  key={`${t.id}-${i}`}
                  onClick={() => playQueue(queue, i)}
                  className={cn(
                    "group flex cursor-pointer items-center gap-2.5 rounded-xl border px-2.5 py-2 transition-colors",
                    active ? "bg-[var(--active-pill)] bd-strong" : "border-transparent hover:bg-forest/60"
                  )}
                >
                  <div className="flex w-4 shrink-0 items-center justify-center">
                    {active ? (
                      <div className={cn("flex h-3 items-end gap-[2px]", !isPlaying && "eq-paused")}>
                        <span className="eq-bar h-3 w-[2px] rounded-full bg-ivory" />
                        <span className="eq-bar h-2 w-[2px] rounded-full bg-sage" style={{ animationDelay: "0.2s" }} />
                        <span className="eq-bar h-3 w-[2px] rounded-full bg-ivory" style={{ animationDelay: "0.35s" }} />
                      </div>
                    ) : (
                      <span className="font-mono text-[10px] text-warmgray/60">{i + 1}</span>
                    )}
                  </div>
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border bd">
                    <Cover src={t.artwork} seed={t.id} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={cn("truncate text-[12.5px]", active ? "font-semibold" : "font-medium text-ivory/90")}>{t.title}</p>
                    <p className="truncate text-[11px] text-warmgray/75">{t.artist}</p>
                  </div>
                  {!active && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromQueue(i);
                      }}
                      className="p-1 text-warmgray opacity-0 transition-opacity hover:text-ivory group-hover:opacity-100"
                      aria-label={`Remove ${t.title} from queue`}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
}