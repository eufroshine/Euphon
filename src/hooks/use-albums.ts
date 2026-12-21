import { useQuery } from "@tanstack/react-query";
import type { Album } from "@/types/album";

export type { Album };

export const useAlbumSearch = (query: string) =>
  useQuery({
    queryKey: ["albums", query],
    enabled: query.length >= 2,
    queryFn: async (): Promise<Album[]> => {
      const res = await fetch(`/api/albums/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("Gagal mencari album");
      return res.json();
    },
  });