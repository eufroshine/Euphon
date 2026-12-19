// Server-side only
import type { Track } from "@/types/track";

const SEARCH = "https://archive.org/advancedsearch.php";
const MUSIC = "mediatype:audio AND collection:(netlabels OR audio_music)";

const clean = (s: string) => s.replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const one = (v: any) => (Array.isArray(v) ? v[0] : v);

function licenseLabel(url?: string): string | undefined {
  if (!url) return undefined;
  if (/publicdomain|\/zero\//i.test(url)) return "Public Domain / CC0";
  const m = /licenses\/([a-z-]+)\/([\d.]+)/i.exec(url);
  return m ? `CC ${m[1].toUpperCase()} ${m[2]}` : undefined;
}

async function search(q: string, sort?: string): Promise<Track[]> {
  const qs = new URLSearchParams({ q, rows: "12", output: "json" });
  ["identifier", "title", "creator", "licenseurl"].forEach((f) => qs.append("fl[]", f));
  if (sort) qs.append("sort[]", sort);

  const res = await fetch(`${SEARCH}?${qs}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Archive ${res.status}`);
  const json = await res.json();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (json.response?.docs ?? []).map((d: any): Track => ({
    id: String(d.identifier),
    title: one(d.title) ?? "Untitled",
    artist: Array.isArray(d.creator) ? d.creator.join(", ") : (d.creator ?? "Unknown artist"),
    artwork: `https://archive.org/services/img/${encodeURIComponent(d.identifier)}`,
    duration: 0, // diketahui setelah diputar
    source: "archive",
    sources: ["archive"],
    license: licenseLabel(one(d.licenseurl)),
  }));
}

export const getTrending = () => search(MUSIC, "downloads desc");

export async function searchTracks(query: string): Promise<Track[]> {
  const s = clean(query);
  if (!s) return [];
  return search(`(title:(${s}) OR creator:(${s})) AND ${MUSIC}`);
}

/** Mencari file MP3 pertama di item, lalu membentuk URL download-nya. */
export async function getStreamUrl(id: string): Promise<string | null> {
  const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(id)}`, {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return null;
  const json = await res.json();
  const files: { name: string; format?: string }[] = json.files ?? [];
  const pick =
    files.find((f) => f.format === "VBR MP3") ??
    files.find((f) => /mp3/i.test(f.format ?? "")) ??
    files.find((f) => f.format === "Ogg Vorbis");
  if (!pick) return null;
  return `https://archive.org/download/${encodeURIComponent(id)}/${pick.name.split("/").map(encodeURIComponent).join("/")}`;
}