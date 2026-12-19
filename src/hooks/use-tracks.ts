import { useQuery } from "@tanstack/react-query";
import type { Track } from "@/types/track";

async function fetchTracks(url: string): Promise<Track[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Gagal memuat lagu");
  return res.json();
}

export const useTrending = () =>
  useQuery({ queryKey: ["trending"], queryFn: () => fetchTracks("/api/tracks/trending") });

export const useSearch = (query: string) =>
  useQuery({
    queryKey: ["search", query],
    queryFn: () => fetchTracks(`/api/tracks/search?q=${encodeURIComponent(query)}`),
    enabled: query.length >= 2,
  });
