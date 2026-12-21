// Server-side only
import * as jamendo from "./jamendo";
import * as euphon from "./euphon";
import type { Album } from "@/types/album";

export async function searchAlbums(query: string): Promise<Album[]> {
  const jobs = [
    { name: "euphon", run: euphon.searchAlbums(query) },
    { name: "jamendo", run: jamendo.searchAlbums(query) },
  ];
  const results = await Promise.allSettled(jobs.map((j) => j.run));
  return results.flatMap((r, i) => {
    if (r.status === "rejected") {
      console.error(`[albums:${jobs[i].name}]`, r.reason);
      return [];
    }
    return r.value;
  });
}