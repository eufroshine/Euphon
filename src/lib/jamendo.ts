// Server-side only
import type { Track } from "@/types/track";
import type { Album } from "@/types/album";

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
    genre: t.musicinfo?.tags?.genres?.[0] || undefined,
  };
}

const BASE_PARAMS = { limit: "24", audioformat: "mp32", include: "musicinfo" };

export async function getTrending(): Promise<Track[]> {
  return (await jamendoGet("/tracks/", { ...BASE_PARAMS, order: "popularity_week" })).map(toTrack);
}

export async function searchTracks(query: string): Promise<Track[]> {
  return (await jamendoGet("/tracks/", { ...BASE_PARAMS, search: query })).map(toTrack);
}

/** Lagu populer dengan tag genre tertentu (mis. "electronic"). */
export async function getByGenre(genre: string): Promise<Track[]> {
  const tag = genre.toLowerCase().replace(/[^a-z]/g, "");
  if (!tag) return [];
  return (
    await jamendoGet("/tracks/", { ...BASE_PARAMS, limit: "12", tags: tag, order: "popularity_week" })
  ).map(toTrack);
}

export async function getStreamUrl(id: string): Promise<string | null> {
  const results = await jamendoGet("/tracks/", { id, audioformat: "mp32" });
  return results[0]?.audio || null;
}

export async function searchAlbums(query: string): Promise<Album[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows: any[] = await jamendoGet("/albums/tracks/", { namesearch: query, limit: "8" });

  return rows
    .filter((a) => a.tracks?.length)
    .map(
      (a): Album => ({
        id: String(a.id),
        source: "jamendo",
        title: a.name ?? "Untitled album",
        artist: a.artist_name ?? "Unknown artist",
        artwork: a.image ?? null,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        tracks: a.tracks.map((t: any): Track => ({
          id: String(t.id),
          title: t.name ?? "Untitled",
          artist: a.artist_name ?? "Unknown artist",
          artwork: a.image ?? null,
          duration: Number(t.duration) || 0,
          source: "jamendo",
          sources: ["jamendo"],
          album: a.name,
        })),
      })
    );
}