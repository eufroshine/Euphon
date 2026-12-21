"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, GripVertical, X } from "lucide-react";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { useUI } from "@/store/ui";
import { cn } from "@/lib/utils";
import { AddToPlaylist } from "./add-to-playlist";
import { Cover } from "./cover";
import { LikeButton, ScrubBar, Transport } from "./player-controls";
import { SourceBadges } from "./source-badges";

export function RightPanel() {
  const { rightOpen, setRightOpen, setVinylOpen } = useUI();
  const { queue, index, isPlaying, playQueue, removeFromQueue, moveInQueue, clearQueue } = usePlayer();
  const track = usePlayer(selectCurrentTrack);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const ctrl = "rounded p-1 text-warmgray hover:text-ivory disabled:opacity-30 disabled:hover:text-warmgray";

  return (
    <>
      {rightOpen && (
        <div className="fixed inset-0 z-40 bg-obsidian/70 backdrop-blur-sm xl:hidden" onClick={() => setRightOpen(false)} />
      )}
      <aside
        className={cn(
          "fixed bottom-[calc(74px+env(safe-area-inset-bottom))] right-0 top-[68px] z-50 flex w-[308px] shrink-0 flex-col overflow-hidden rounded-2xl border bd bg-graphite transition-transform duration-200 xl:static xl:h-full",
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
                  {track.license && <p className="mt-1 font-mono text-[10px] text-warmgray/70">{track.license}</p>}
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
          <div className="mb-2.5 flex items-center justify-between px-1">
            <h3 className="text-[14px] font-semibold tracking-tight">
              Queue <span className="font-mono text-[11px] font-normal text-warmgray/70">{queue.length}</span>
            </h3>
            {queue.length > 1 && (
              <button
                onClick={clearQueue}
                className="font-mono text-[10.5px] text-warmgray underline transition-colors hover:text-ivory"
              >
                Clear
              </button>
            )}
          </div>

          <div className="thin-scroll flex-1 space-y-1 overflow-y-auto pr-0.5">
            {queue.length === 0 && (
              <p className="px-1 text-xs text-warmgray/70">
                Your queue is empty. Use the add-to-queue buttons on any song.
              </p>
            )}
            {queue.map((t, i) => {
              const active = i === index;
              return (
                <div
                  key={`${t.id}-${i}`}
                  draggable
                  onDragStart={(e) => {
                    setDragFrom(i);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", String(i));
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOverIdx(i);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragFrom !== null && dragFrom !== i) moveInQueue(dragFrom, i);
                    setDragFrom(null);
                    setOverIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragFrom(null);
                    setOverIdx(null);
                  }}
                  onClick={() => playQueue(queue, i)}
                  className={cn(
                    "group relative flex cursor-pointer items-center gap-2 rounded-xl border px-2 py-2 transition-colors",
                    active ? "bg-[var(--active-pill)] bd-strong" : "border-transparent hover:bg-forest/60",
                    dragFrom === i && "opacity-40",
                    overIdx === i && dragFrom !== null && dragFrom !== i && "!border-t-sage"
                  )}
                >
                  <GripVertical size={12} className="shrink-0 cursor-grab text-warmgray/40 group-hover:text-warmgray" />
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

                  <div
                    className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center rounded-lg bg-elev/95 px-0.5 opacity-100 shadow transition-opacity focus-within:opacity-100 xl:opacity-0 xl:group-hover:opacity-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button onClick={() => moveInQueue(i, i - 1)} disabled={i === 0} aria-label="Move up" className={ctrl}>
                      <ChevronUp size={13} />
                    </button>
                    <button
                      onClick={() => moveInQueue(i, i + 1)}
                      disabled={i === queue.length - 1}
                      aria-label="Move down"
                      className={ctrl}
                    >
                      <ChevronDown size={13} />
                    </button>
                    {!active && (
                      <button onClick={() => removeFromQueue(i)} aria-label={`Remove ${t.title} from queue`} className={ctrl}>
                        <X size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
}