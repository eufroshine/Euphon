import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import * as catalog from "@/lib/catalog";
import * as euphon from "@/lib/euphon";
import {
  SEED_WORDS,
  dedupeById,
  diversify,
  groupByArtist,
  norm,
  pickSome,
  rowToTrack,
  tasteProfile,
  type PlayRow,
} from "@/lib/recommend";
import type { Track } from "@/types/track";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Shelf {
  id: string;
  title: string;
  subtitle?: string;
  tracks: Track[];
}

async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p;
  } catch (e) {
    console.error("[home]", e);
    return fallback;
  }
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const seeds = pickSome(SEED_WORDS, 2);

  const loadPlays = async (): Promise<PlayRow[]> => {
    const { data, error } = await supabase
      .from("play_history")
      .select("track_id,title,artist,artwork,duration,source,genre,played_at")
      .order("played_at", { ascending: false })
      .limit(150);
    if (error) throw error;
    return (data ?? []) as PlayRow[];
  };

  const [trending, own, seedLists, plays] = await Promise.all([
    safe(catalog.getTrending(), [] as Track[]),
    safe(euphon.getAll(), [] as Track[]),
    Promise.all(seeds.map((s) => safe(catalog.searchTracks(s), [] as Track[]))),
    user ? safe(loadPlays(), [] as PlayRow[]) : Promise.resolve([] as PlayRow[]),
  ]);

  const playedTracks = dedupeById(plays.map(rowToTrack));
  const pool = dedupeById([...own, ...trending, ...seedLists.flat(), ...playedTracks]);

  // ---- For You (berdasarkan riwayat dengar) ----
  const profile = tasteProfile(plays);
  const forYou: Shelf[] = [];

  const artistShelves = await Promise.all(
    profile.topArtists.slice(0, 2).map(async (name): Promise<Shelf | null> => {
      const found = await safe(catalog.searchTracks(name), [] as Track[]);
      const mine = found.filter(
        (t) => norm(t.artist).includes(norm(name)) && !profile.playedIds.has(t.id)
      );
      return mine.length
        ? { id: `artist-${norm(name)}`, title: `More from ${name}`, subtitle: "Because you keep coming back", tracks: mine.slice(0, 12) }
        : null;
    })
  );
  artistShelves.forEach((s) => s && forYou.push(s));

  if (profile.topGenres[0]) {
    const genre = profile.topGenres[0];
    const found = await safe(catalog.getByGenre(genre), [] as Track[]);
    const fresh = diversify(found.filter((t) => !profile.playedIds.has(t.id))).slice(0, 12);
    if (fresh.length) {
      forYou.push({ id: `genre-${norm(genre)}`, title: `More ${genre}`, subtitle: "Similar to what you've been playing", tracks: fresh });
    }
  }

  // Artis dari lagu EUPHON (yang kamu unggah) ditaruh paling depan
  const ownIds = new Set(own.map((t) => t.id));
  const hasOwn = (g: { tracks: Track[] }) => (g.tracks.some((t) => ownIds.has(t.id)) ? 1 : 0);
  const artistMixes = groupByArtist(pool, 2, 40)
    .sort((a, b) => hasOwn(b) - hasOwn(a) || b.tracks.length - a.tracks.length)
    .slice(0, 8);

  // ---- Discover (acak, bervariasi) ----
  const shown = new Set(forYou.flatMap((s) => s.tracks.map((t) => t.id)));
  const discover = diversify(pool.filter((t) => !shown.has(t.id))).slice(0, 24);

  return NextResponse.json({
    personalized: plays.length > 0,
    forYou,
    artistMixes,
    discover,
  });
}