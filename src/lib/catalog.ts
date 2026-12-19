// Menggabungkan beberapa sumber musik menjadi satu daftar
import * as audius from "./audius";
import * as jamendo from "./jamendo";
import type { Track } from "@/types/track";

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function interleave(a: Track[], b: Track[]): Track[] {
  const out: Track[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i]) out.push(a[i]);
    if (b[i]) out.push(b[i]);
  }
  return out;
}

/** Lagu dengan judul + artis sama dari dua sumber digabung; label sumbernya ikut digabung. */
function dedupe(list: Track[]): Track[] {
  const map = new Map<string, Track>();
  for (const t of list) {
    const key = `${norm(t.title)}|${norm(t.artist)}`;
    const existing = map.get(key);
    if (existing) {
      existing.sources = Array.from(new Set([...existing.sources, ...t.sources]));
    } else {
      map.set(key, { ...t, sources: [...t.sources] });
    }
  }
  return [...map.values()];
}

async function merge(fa: Promise<Track[]>, fb: Promise<Track[]>): Promise<Track[]> {
  const [a, b] = await Promise.allSettled([fa, fb]);
  if (a.status === "rejected") console.error("[audius]", a.reason);
  if (b.status === "rejected") console.error("[jamendo]", b.reason);
  return dedupe(
    interleave(a.status === "fulfilled" ? a.value : [], b.status === "fulfilled" ? b.value : [])
  );
}

export const getTrending = () => merge(audius.getTrending(), jamendo.getTrending());
export const searchTracks = (q: string) => merge(audius.searchTracks(q), jamendo.searchTracks(q));