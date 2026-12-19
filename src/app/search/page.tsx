"use client";

import { useEffect, useState } from "react";
import { useSearch } from "@/hooks/use-tracks";
import { Input } from "@/components/ui/input";
import { TrackRow } from "@/components/track-row";

export default function SearchPage() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const { data, isFetching } = useSearch(query);

  useEffect(() => {
    const t = setTimeout(() => setQuery(text.trim()), 350);
    return () => clearTimeout(t);
  }, [text]);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight">Cari</h1>
      <Input
        className="mt-4"
        placeholder="Judul lagu atau nama artis"
        value={text}
        onChange={(e) => setText(e.target.value)}
        autoFocus
      />
      <div className="mt-6 space-y-1">
        {query.length < 2 && <p className="text-sm text-muted">Ketik minimal 2 huruf untuk mencari.</p>}
        {isFetching && <p className="text-sm text-muted">Mencari…</p>}
        {!isFetching && query.length >= 2 && data?.length === 0 && (
          <p className="text-sm text-muted">Tidak ada hasil untuk “{query}”. Coba kata kunci lain.</p>
        )}
        {data?.map((_, i) => (
          <TrackRow key={data[i].id} tracks={data} index={i} />
        ))}
      </div>
    </div>
  );
}
