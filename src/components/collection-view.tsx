"use client";

import Link from "next/link";
import { ChevronLeft, Play, Shuffle, X } from "lucide-react";
import { usePlayer } from "@/store/player";
import { Art } from "./art";
import { Cover } from "./cover";
import { TrackRow } from "./track-row";
import type { Track } from "@/types/track";

function totalLabel(seconds: number) {
  const m = Math.round(seconds / 60);
  if (m < 1) return "";
  return m >= 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m} min`;
}

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function CollectionView({
  kind,
  title,
  subtitle,
  art,
  tracks,
  backHref,
  backLabel,
  actions,
  onRemove,
}: {
  kind: string;
  title: string;
  subtitle?: string;
  art?: string;
  tracks: Track[];
  backHref: string;
  backLabel: string;
  actions?: React.ReactNode;
  onRemove?: (t: Track) => void;
}) {
  const playQueue = usePlayer((s) => s.playQueue);
  const total = tracks.reduce((n, t) => n + (t.duration || 0), 0);
  const meta = [`${tracks.length} ${tracks.length === 1 ? "song" : "songs"}`, totalLabel(total)]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="view-enter space-y-6 pb-4">
      <Link href={backHref} className="inline-flex items-center gap-1 font-mono text-[11px] text-warmgray hover:text-ivory">
        <ChevronLeft size={13} /> {backLabel}
      </Link>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
        <div className="h-44 w-44 shrink-0 overflow-hidden rounded-2xl border bd shadow-2xl sm:h-48 sm:w-48">
          {art ? <Art name={art} /> : <Cover src={tracks.find((t) => t.artwork)?.artwork ?? null} seed={title} />}
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-warmgray/75">{kind}</p>
          <h1 className="mt-1 break-words font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-warmgray">{subtitle}</p>}
          <p className="mt-1 text-xs text-warmgray/80">{meta}</p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              disabled={!tracks.length}
              onClick={() => playQueue(tracks, 0)}
              className="inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-[13px] font-semibold text-obsidian transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Play size={15} fill="currentColor" /> Play
            </button>
            <button
              disabled={!tracks.length}
              onClick={() => playQueue(shuffled(tracks), 0)}
              className="inline-flex items-center gap-2 rounded-full border bd px-5 py-2.5 text-[13px] text-warmgray transition-colors hover:text-ivory disabled:opacity-50"
            >
              <Shuffle size={14} /> Shuffle
            </button>
            {actions}
          </div>
        </div>
      </div>

      {tracks.length === 0 ? (
        <p className="list-card p-12 text-center text-sm text-warmgray">
          No songs here yet. Use the playlist icon on any song to add it.
        </p>
      ) : (
        <div className="list-card">
          {tracks.map((_, i) => (
            <div key={`${tracks[i].id}-${i}`} className="flex items-center">
              <div className="min-w-0 flex-1">
                <TrackRow tracks={tracks} index={i} />
              </div>
              {onRemove && (
                <button
                  onClick={() => onRemove(tracks[i])}
                  aria-label={`Remove ${tracks[i].title} from this playlist`}
                  className="mr-3 shrink-0 p-1.5 text-warmgray transition-colors hover:text-ivory"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}