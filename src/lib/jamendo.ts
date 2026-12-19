// Server-side only
import type { Track } from "@/types/track";

const BASE = "https://api.jamendo.com/v3.0";
const clientId = process.env.JAMENDO_CLIENT_ID ?? "";

async function jamendoGet(path: string, params: Record<string, string> = {}) {
  if (!clientId) return [];
  const qs = new URLSearchParams({ client_id: clientId, format: "json", ...params });
  const res = await fetch(`${BASE}${path}?${qs}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Jamendo ${res.status}`);
  const json = await res.json();
  return json.results ?? [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toTrack(t: any): Track {
  return {
    id: String(t.id),
    title: t.name ?? "Tanpa judul",
    artist: t.artist_name ?? "Artis tidak diketahui",
    artwork: t.image ?? t.album_image ?? null,
    duration: Number(t.duration) || 0,
    source: "jamendo",
    sources: ["jamendo"],
  };
}

export async function getTrending(): Promise<Track[]> {
  return (
    await jamendoGet("/tracks/", { limit: "24", order: "popularity_week", audioformat: "mp32" })
  ).map(toTrack);
}

export async function searchTracks(query: string): Promise<Track[]> {
  return (
    await jamendoGet("/tracks/", { limit: "24", search: query, audioformat: "mp32" })
  ).map(toTrack);
}

export async function getStreamUrl(id: string): Promise<string | null> {
  const results = await jamendoGet("/tracks/", { id, audioformat: "mp32" });
  return results[0]?.audio || null;
}