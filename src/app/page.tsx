"use client";

import Link from "next/link";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Play, Shuffle } from "lucide-react";
import { useTrending } from "@/hooks/use-tracks";
import { useLikes } from "@/hooks/use-likes";
import { useHome } from "@/hooks/use-home";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { Art } from "@/components/art";
import { Cover } from "@/components/cover";
import { TrackShelf } from "@/components/track-shelf";
import { cn } from "@/lib/utils";

const SLIDES = [
  { eyebrow: "E U P H O N .", l1: "A DIFFERENT", l2: "WAY TO LISTEN.", art: "hero_anime", start: 0 },
  { eyebrow: "C U R A T E D", l1: "DEEP FOREST", l2: "SESSIONS.", art: "hero_forest", start: 6 },
  { eyebrow: "M I D N I G H T", l1: "LATE NIGHT", l2: "FREQUENCIES.", art: "hero_city", start: 12 },
  { eyebrow: "S T U D I O", l1: "MONOCHROME", l2: "ACOUSTICS.", art: "hero_mono", start: 18 },
];

export default function HomePage() {
  const qc = useQueryClient();
  const [slide, setSlide] = useState(0);
  const { data: tracks = [], isLoading, isError, refetch } = useTrending();
  const { user, likes } = useLikes();
  const { data: home, isLoading: homeLoading, isFetching: homeFetching } = useHome();
  const current = usePlayer(selectCurrentTrack);
  const playQueue = usePlayer((s) => s.playQueue);
  const s = SLIDES[slide];
  const go = (i: number) => setSlide((i + SLIDES.length) % SLIDES.length);

  const mixes = [
    { title: "All Tracks", subtitle: "Everything trending", art: "mix_daily", list: tracks },
    { title: "EUPHON Originals", subtitle: "Uploaded by EUPHON", art: "mix_focus", list: tracks.filter((t) => t.sources.includes("euphon")) },
    { title: "Audius Picks", subtitle: "Independent artists", art: "mix_chill", list: tracks.filter((t) => t.sources.includes("audius")) },
    { title: "Jamendo Picks", subtitle: "Free licensed music", art: "mix_indie", list: tracks.filter((t) => t.sources.includes("jamendo")) },
    { title: "Open Archive", subtitle: "Public domain & CC", art: "nightwemet", list: tracks.filter((t) => t.sources.some((x) => x === "openverse" || x === "archive")) },
    { title: "Liked Songs", subtitle: "Your favorites", art: "mix_anime", list: likes },
  ].filter((m) => m.list.length > 0);

  return (
    <div className="view-enter space-y-8 pb-4">
      {/* Hero */}
      <section className="relative h-[250px] w-full overflow-hidden rounded-2xl border bd sm:h-[268px]">
        <div className="absolute inset-0">
          <Art name={s.art} />
        </div>
        <div className="relative z-10 flex h-full max-w-xl flex-col justify-center px-7 sm:px-10">
          <p className="mb-3 font-mono text-[11px] tracking-[0.28em] text-ivory/80">{s.eyebrow}</p>
          <h1 className="font-display text-3xl font-bold uppercase leading-[1.04] tracking-tight sm:text-[42px]">
            {s.l1}
            <br />
            {s.l2}
          </h1>
          <div className="mt-6 flex items-center gap-3">
            <button
              disabled={!tracks.length}
              onClick={() => playQueue(tracks, Math.min(s.start, tracks.length - 1))}
              className="inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-[13px] font-semibold text-obsidian shadow-lg transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
            >
              <Play size={16} fill="currentColor" /> Play Now
            </button>
            <button onClick={() => go(slide + 1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/35 transition-colors hover:bg-ivory/10" aria-label="Next slide">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
        <div className="absolute bottom-4 right-5 z-10 flex items-center gap-2.5">
          <span className="font-mono text-[11px] tabular-nums tracking-wider text-ivory/85">
            0{slide + 1} / 0{SLIDES.length}
          </span>
          <button onClick={() => go(slide - 1)} className="flex h-7 w-7 items-center justify-center rounded-full border border-ivory/30 bg-obsidian/45 backdrop-blur-sm hover:bg-ivory/15" aria-label="Previous slide">
            <ChevronLeft size={13} />
          </button>
          <button onClick={() => go(slide + 1)} className="flex h-7 w-7 items-center justify-center rounded-full border border-ivory/30 bg-obsidian/45 backdrop-blur-sm hover:bg-ivory/15" aria-label="Next slide">
            <ChevronRight size={13} />
          </button>
        </div>
      </section>

      {isLoading && <p className="text-sm text-warmgray">Loading tracks…</p>}
      {isError && (
        <p className="text-sm text-warmgray">
          Tracks failed to load. Check your API keys, then{" "}
          <button onClick={() => refetch()} className="text-ivory underline">try again</button>.
        </p>
      )}

      {/* For You: rekomendasi dari riwayat dengar */}
      {home?.forYou.map((shelf) => (
        <TrackShelf key={shelf.id} title={shelf.title} subtitle={shelf.subtitle} tracks={shelf.tracks} />
      ))}
      {!homeLoading && home && home.forYou.length === 0 && (
        <p className="rounded-2xl border bd bg-graphite/60 px-5 py-4 text-xs text-warmgray">
          {user ? (
            "Play a few songs and recommendations based on your taste will show up here."
          ) : (
            <>
              <Link href="/login" className="text-ivory underline">Sign in</Link> to get recommendations based on what you play.
            </>
          )}
        </p>
      )}

      {/* Artist Mixes: artis yang sama → satu playlist */}
      {home && home.artistMixes.length > 0 && (
        <section>
          <h2 className="font-display text-[19px] font-bold tracking-tight">Artist Mixes</h2>
          <p className="mb-3.5 mt-0.5 text-xs text-warmgray/80">Songs grouped by artist</p>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
            {home.artistMixes.map((m) => (
              <button
                key={m.artist}
                onClick={() => playQueue(m.tracks, 0)}
                className="mix-card group relative flex aspect-[4/4.35] flex-col justify-end overflow-hidden rounded-2xl border bd bg-graphite text-left"
              >
                <div className="absolute inset-0">
                  <Cover src={m.tracks.find((t) => t.artwork)?.artwork ?? null} seed={m.artist} />
                </div>
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(23,24,23,0.92) 8%, rgba(23,24,23,0.3) 55%, transparent 100%)" }} />
                <span className="absolute right-3 top-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-ivory text-obsidian opacity-0 shadow-lg transition-all group-hover:translate-y-0 group-hover:opacity-100">
                  <Play size={16} fill="currentColor" />
                </span>
                <div className="relative z-10 p-3.5">
                  <h3 className="truncate text-[13.5px] font-semibold">{m.artist}</h3>
                  <p className="mt-0.5 truncate text-[11px] text-warmgray/80">{m.tracks.length} songs</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Discover: acak dan bervariasi */}
      {home && home.discover.length > 0 && (
        <TrackShelf
          title="Discover"
          subtitle="A random mix from every source"
          tracks={home.discover}
          action={
            <button
              onClick={() => qc.invalidateQueries({ queryKey: ["home"] })}
              disabled={homeFetching}
              className="flex items-center gap-1.5 rounded-full border bd px-3 py-1.5 text-xs text-warmgray transition-colors hover:text-ivory disabled:opacity-50"
            >
              <Shuffle size={13} /> {homeFetching ? "Mixing…" : "Shuffle"}
            </button>
          }
        />
      )}
      {homeLoading && <p className="text-sm text-warmgray">Finding music for you…</p>}

      {/* Mix berdasarkan sumber */}
      {mixes.length > 0 && (
        <section>
          <h2 className="mb-3.5 font-display text-[19px] font-bold tracking-tight">Made for You</h2>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
            {mixes.map((m) => (
              <button
                key={m.title}
                onClick={() => playQueue(m.list, 0)}
                className="mix-card group relative flex aspect-[4/4.35] flex-col justify-end overflow-hidden rounded-2xl border bd bg-graphite text-left"
              >
                <div className="absolute inset-0">
                  <Art name={m.art} />
                </div>
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(23,24,23,0.92) 8%, rgba(23,24,23,0.35) 52%, transparent 100%)" }} />
                <span className="absolute right-3 top-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-ivory text-obsidian opacity-0 shadow-lg transition-all group-hover:translate-y-0 group-hover:opacity-100">
                  <Play size={16} fill="currentColor" />
                </span>
                <div className="relative z-10 p-3.5">
                  <h3 className="truncate text-[13.5px] font-semibold">{m.title}</h3>
                  <p className="mt-0.5 truncate text-[11px] text-warmgray/80">{m.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Trending */}
      {tracks.length > 0 && (
        <section>
          <div className="mb-3.5 flex items-center justify-between">
            <h2 className="font-display text-[19px] font-bold tracking-tight">Trending Now</h2>
            <Link href="/trending" className="text-xs text-warmgray transition-colors hover:text-ivory">See all →</Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {tracks.slice(0, 5).map((t, i) => {
              const active = current?.id === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => playQueue(tracks, i)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-2 text-left transition-colors",
                    active ? "bg-[var(--active-pill)] bd-strong" : "border-transparent hover:bg-[var(--card-hover)]"
                  )}
                >
                  <span className={cn("w-4 shrink-0 text-center font-mono text-[13px]", active ? "font-semibold" : "text-warmgray/70")}>{i + 1}</span>
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border bd">
                    <Cover src={t.artwork} seed={t.id} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">{t.title}</p>
                    <p className="truncate text-[11px] text-warmgray/80">{t.artist}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}