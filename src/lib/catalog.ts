// Menggabungkan beberapa sumber musik menjadi satu daftar
import * as audius from "./audius";
import * as jamendo from "./jamendo";
import * as euphon from "./euphon";
import * as openverse from "./openverse";
import * as archive from "./archive";
import type { Track } from "@/types/track";

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function interleave(lists: Track[][]): Track[] {
  const out: Track[] = [];
  const max = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < max; i++) {
    for (const l of lists) if (l[i]) out.push(l[i]);
  }
  return out;
}

/** Lagu dengan judul + artis sama dari beberapa sumber digabung; label sumbernya ikut digabung. */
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

async function merge(jobs: { name: string; run: Promise<Track[]> }[]): Promise<Track[]> {
  const results = await Promise.allSettled(jobs.map((j) => j.run));
  const lists = results.map((r, i) => {
    if (r.status === "rejected") {
      console.error(`[${jobs[i].name}]`, r.reason);
      return [];
    }
    return r.value;
  });
  return dedupe(interleave(lists));
}

export const getTrending = () =>
  merge([
    { name: "euphon", run: euphon.getTrending() },
    { name: "audius", run: audius.getTrending() },
    { name: "jamendo", run: jamendo.getTrending() },
    { name: "openverse", run: openverse.getTrending() },
    { name: "archive", run: archive.getTrending() },
  ]);

export const searchTracks = (q: string) =>
  merge([
    { name: "euphon", run: euphon.searchTracks(q) },
    { name: "audius", run: audius.searchTracks(q) },
    { name: "jamendo", run: jamendo.searchTracks(q) },
    { name: "openverse", run: openverse.searchTracks(q) },
    { name: "archive", run: archive.searchTracks(q) },
  ]);

export const getByGenre = (genre: string) =>
  merge([
    { name: "audius", run: audius.getByGenre(genre) },
    { name: "jamendo", run: jamendo.getByGenre(genre) },
    { name: "openverse", run: openverse.searchTracks(genre) },
    { name: "archive", run: archive.searchTracks(genre) },
  ]);