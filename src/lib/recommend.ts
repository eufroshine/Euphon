// Server-side only
import type { Source, Track } from "@/types/track";

export interface PlayRow {
  track_id: string;
  title: string;
  artist: string;
  artwork: string | null;
  duration: number;
  source: string;
  genre: string | null;
  played_at: string;
}

export const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** "A, B", "A & B", "A feat. B" → "A" */
export function primaryArtist(artist: string) {
  return artist.split(/\s*(?:,|&|;|\bfeat\.?|\bft\.?|\bx\b)\s*/i)[0]?.trim() || artist;
}

export function artistNames(t: Track): string[] {
  return t.artists?.length ? t.artists : [primaryArtist(t.artist)];
}

export function rowToTrack(r: PlayRow): Track {
  return {
    id: r.track_id,
    title: r.title,
    artist: r.artist,
    artwork: r.artwork,
    duration: r.duration,
    source: r.source as Source,
    sources: [r.source as Source],
    genre: r.genre ?? undefined,
  };
}

/** Profil selera: artis dan genre teratas dari riwayat; pemutaran baru lebih berbobot (paruh waktu 14 hari). */
export function tasteProfile(plays: PlayRow[], now = Date.now()) {
  const artists = new Map<string, { name: string; score: number }>();
  const genres = new Map<string, number>();

  for (const p of plays) {
    const ageDays = Math.max(0, (now - new Date(p.played_at).getTime()) / 86_400_000);
    const w = Math.pow(0.5, ageDays / 14);

    const name = primaryArtist(p.artist);
    const key = norm(name);
    const a = artists.get(key) ?? { name, score: 0 };
    a.score += w;
    artists.set(key, a);

    if (p.genre) genres.set(p.genre, (genres.get(p.genre) ?? 0) + w);
  }

  return {
    topArtists: [...artists.values()].sort((a, b) => b.score - a.score).slice(0, 3).map((a) => a.name),
    topGenres: [...genres.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([g]) => g),
    playedIds: new Set(plays.map((p) => p.track_id)),
  };
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pickSome = <T>(arr: T[], n: number) => shuffle(arr).slice(0, n);

export function dedupeById(list: Track[]): Track[] {
  const seen = new Set<string>();
  return list.filter((t) => (seen.has(t.id) ? false : (seen.add(t.id), true)));
}

/** Mengacak, lalu menghindari dua lagu berurutan dari artis yang sama. */
export function diversify(tracks: Track[]): Track[] {
  const pool = shuffle(tracks);
  const out: Track[] = [];
  while (pool.length) {
    const last = out[out.length - 1];
    let i = last ? pool.findIndex((t) => norm(primaryArtist(t.artist)) !== norm(primaryArtist(last.artist))) : 0;
    if (i < 0) i = 0;
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}

/** Mengelompokkan lagu per artis (duet dihitung untuk tiap artisnya); hanya artis dengan ≥ min lagu. */
export function groupByArtist(tracks: Track[], min = 2, max = 6) {
  const groups = new Map<string, { artist: string; tracks: Track[] }>();
  for (const t of tracks) {
    for (const name of new Set(artistNames(t))) {
      const key = norm(name);
      if (!key) continue;
      const g = groups.get(key) ?? { artist: name, tracks: [] };
      if (!g.tracks.some((x) => x.id === t.id)) g.tracks.push(t);
      groups.set(key, g);
    }
  }
  return [...groups.values()]
    .filter((g) => g.tracks.length >= min)
    .sort((a, b) => b.tracks.length - a.tracks.length || a.artist.localeCompare(b.artist))
    .slice(0, max);
}

/** Kata acak untuk membuat Discover berbeda tiap dimuat. */
export const SEED_WORDS = [
  "chill", "piano", "night", "acoustic", "electronic", "jazz", "ambient",
  "indie", "lofi", "rock", "guitar", "dream", "summer", "cinematic",
];