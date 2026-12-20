// Server-side only: dipanggil dari API routes (src/app/api/*)
import type { Track } from "@/types/track";

const BASE = "https://api.audius.co/v1";
const apiKey = process.env.AUDIUS_API_KEY ?? "";

async function audiusGet(path: string, params: Record<string, string> = {}) {
  const qs = new URLSearchParams({ app_name: "EUPHON", ...params });
  if (apiKey) qs.set("api_key", apiKey);
  const res = await fetch(`${BASE}${path}?${qs}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Audius ${res.status}: ${await res.text()}`);
  const json = await res.json();
  return json.data ?? [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toTrack(t: any): Track {
  return {
    id: String(t.id),
    title: t.title ?? "Tanpa judul",
    artist: t.user?.name ?? "Artis tidak diketahui",
    artwork: t.artwork?.["480x480"] ?? t.artwork?.["150x150"] ?? null,
    duration: t.duration ?? 0,
    source: "audius",
    sources: ["audius"],
    genre: t.genre || undefined,
  };
}

export async function getTrending(): Promise<Track[]> {
  return (await audiusGet("/tracks/trending", { limit: "24" })).map(toTrack);
}

export async function searchTracks(query: string): Promise<Track[]> {
  return (await audiusGet("/tracks/search", { query, limit: "24" })).map(toTrack);
}

export function getStreamUrl(trackId: string) {
  const qs = new URLSearchParams({ app_name: "EUPHON" });
  if (apiKey) qs.set("api_key", apiKey);
  return `${BASE}/tracks/${encodeURIComponent(trackId)}/stream?${qs}`;
}

export async function getByGenre(genre: string): Promise<Track[]> {
  return (await audiusGet("/tracks/trending", { genre, limit: "12" })).map(toTrack);
}