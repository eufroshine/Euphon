"use client";

import Link from "next/link";
import { useTrending } from "@/hooks/use-tracks";
import { TrackRow } from "@/components/track-row";

export default function TrendingPage() {
  const { data = [], isLoading } = useTrending();
  return (
    <div className="view-enter space-y-6 pb-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="rounded-full border bd px-3 py-1.5 text-xs text-warmgray hover:text-ivory">← Back</Link>
        <h1 className="font-display text-2xl font-bold">Trending Now</h1>
      </div>
      {isLoading && <p className="text-sm text-warmgray">Loading tracks…</p>}
      <div className="list-card">
        {data.map((_, i) => (
          <TrackRow key={data[i].id} tracks={data} index={i} />
        ))}
      </div>
    </div>
  );
}