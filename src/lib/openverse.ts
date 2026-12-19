// Server-side only
import type { Track } from "@/types/track";

const BASE = "https://api.openverse.org/v1";

async function ovGet(path: string, params: Record<string, string> = {}) {
  const res = await fetch(`${BASE}${path}?${new URLSearchParams(params)}`, {
    headers: { "User-Agent": "EUPHON/1.0" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Openverse ${res.status}`);
  return res.json();
}

function licenseLabel(license?: string, version?: string) {
  if (!license) return undefined;
  const l = license.toLowerCase();
  if (l === "cc0" || l === "pdm") return l.toUpperCase();
  return `CC ${l.toUpperCase()}${version ? ` ${version}` : ""}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toTrack(r: any): Track {
  const d = Number(r.duration) || 0;
  return {
    id: String(r.id),
    title: r.title || "Untitled",
    artist: r.creator || "Unknown artist",
    artwork: r.thumbnail || null,
    // API mengembalikan milidetik; durasi asli juga diperbarui dari elemen audio
    duration: d > 3000 ? Math.round(d / 1000) : d,
    source: "openverse",
    sources: ["openverse"],
    license: licenseLabel(r.license, r.license_version),
  };
}

const FILTERS = {
  category: "music",
  excluded_source: "jamendo",
  license_type: "commercial",
  page_size: "12",
};

export async function getTrending(): Promise<Track[]> {
  const json = await ovGet("/audio/", { q: "instrumental", ...FILTERS });
  return (json.results ?? []).map(toTrack);
}

export async function searchTracks(query: string): Promise<Track[]> {
  const json = await ovGet("/audio/", { q: query, ...FILTERS });
  return (json.results ?? []).map(toTrack);
}

export async function getStreamUrl(id: string): Promise<string | null> {
  const json = await ovGet(`/audio/${encodeURIComponent(id)}/`);
  return json.url || null;
}