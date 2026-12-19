"use client";

import { useTrending } from "@/hooks/use-tracks";
import { TrackCard } from "@/components/track-card";

export default function HomePage() {
  const { data, isLoading, isError, refetch } = useTrending();

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold tracking-tight">Sedang populer</h1>
      <p className="mt-1 text-sm text-muted">Lagu yang paling banyak didengar di Audius minggu ini.</p>

      {isLoading && <p className="mt-8 text-sm text-muted">Memuat lagu…</p>}
      {isError && (
        <p className="mt-8 text-sm text-muted">
          Lagu gagal dimuat. Periksa AUDIUS_API_KEY di .env.local, lalu{" "}
          <button onClick={() => refetch()} className="text-accent underline">
            coba lagi
          </button>
          .
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {data?.map((_, i) => (
          <TrackCard key={data[i].id} tracks={data} index={i} />
        ))}
      </div>
    </div>
  );
}
