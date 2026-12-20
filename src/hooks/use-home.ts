import { useQuery } from "@tanstack/react-query";
import { useUser } from "./use-user";
import type { Track } from "@/types/track";

export interface Shelf {
  id: string;
  title: string;
  subtitle?: string;
  tracks: Track[];
}

export interface HomeData {
  personalized: boolean;
  forYou: Shelf[];
  artistMixes: { artist: string; tracks: Track[] }[];
  discover: Track[];
}

export function useHome() {
  const { data: user } = useUser();
  return useQuery({
    queryKey: ["home", user?.id ?? "guest"],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<HomeData> => {
      const res = await fetch("/api/home", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat rekomendasi");
      return res.json();
    },
  });
}