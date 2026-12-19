"use client";

import { useEffect, useState } from "react";
import { useSearch } from "@/hooks/use-tracks";
import { useUI } from "@/store/ui";
import { Art } from "@/components/art";
import { TrackRow } from "@/components/track-row";

const MOODS = [
  { name: "Late Night", art: "fadeaway" },
  { name: "Focus", art: "mix_focus" },
  { name: "Ambient", art: "drift" },
  { name: "Anime OST", art: "mix_anime" },
  { name: "Indie", art: "mix_indie" },
  { name: "Rainy Day", art: "nightwemet" },
];

export default function SearchPage() {
  const text = useUI((s) => s.searchText);
  const setText = useUI((s) => s.setSearchText);
  const [q, setQ] = useState("");
  const { data = [], isFetching } = useSearch(q);

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 350);
    return () => clearTimeout(t);
  }, [text]);

  const searching = q.length >= 2;

  return (
    <div className="view-enter space-y-6 pb-4">
      <div>
        <h1 className="font-display text-2xl font-bold">{searching ? `Results for "${q}"` : "Browse Moods & Genres"}</h1>
        <p className="mt-1 text-xs text-warmgray">
          {searching ? (isFetching ? "Searching…" : `${data.length} matching tracks`) : "Pick a mood or type in the search bar"}
        </p>
      </div>

      {!searching && (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
          {MOODS.map((m) => (
            <button
              key={m.name}
              onClick={() => setText(m.name.toLowerCase())}
              className="mix-card relative flex h-28 items-end overflow-hidden rounded-2xl border bd p-4 text-left"
            >
              <div className="absolute inset-0">
                <Art name={m.art} />
              </div>
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(23,24,23,0.9), rgba(23,24,23,0.25))" }} />
              <span className="relative z-10 font-display text-lg font-bold">{m.name}</span>
            </button>
          ))}
        </div>
      )}

      {searching && (
        <div className="list-card">
          {data.length === 0 && !isFetching && (
            <p className="p-10 text-center text-sm text-warmgray">No tracks found. Try a different keyword.</p>
          )}
          {data.map((_, i) => (
            <TrackRow key={data[i].id} tracks={data} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}