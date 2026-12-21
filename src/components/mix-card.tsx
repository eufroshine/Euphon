"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { useMix, type Mix } from "@/store/mix";
import { usePlayer } from "@/store/player";
import { Art } from "./art";
import { Cover } from "./cover";

export function MixCard({ mix }: { mix: Mix }) {
  const open = useMix((s) => s.open);
  const playQueue = usePlayer((s) => s.playQueue);

  return (
    <div className="mix-card group relative flex aspect-[4/4.35] flex-col justify-end overflow-hidden rounded-2xl border bd bg-graphite">
      <div className="absolute inset-0">
        {mix.art ? <Art name={mix.art} /> : <Cover src={mix.tracks.find((t) => t.artwork)?.artwork ?? null} seed={mix.title} />}
      </div>
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(to top, rgba(23,24,23,0.92) 8%, rgba(23,24,23,0.35) 52%, transparent 100%)" }}
      />
      <button
        onClick={() => playQueue(mix.tracks, 0)}
        aria-label={`Play ${mix.title}`}
        className="absolute right-3 top-3 z-10 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-ivory text-obsidian opacity-0 shadow-lg transition-all focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
      >
        <Play size={16} fill="currentColor" />
      </button>
      <div className="p-3.5">
        <Link
          href="/mix"
          onClick={() => open(mix)}
          className="block truncate text-[13.5px] font-semibold after:absolute after:inset-0 after:content-['']"
        >
          {mix.title}
        </Link>
        {mix.subtitle && <p className="mt-0.5 truncate text-[11px] text-warmgray/80">{mix.subtitle}</p>}
      </div>
    </div>
  );
}