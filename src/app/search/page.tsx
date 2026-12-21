"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, Play } from "lucide-react";
import { useSearch } from "@/hooks/use-tracks";
import { useAlbumSearch, type Album } from "@/hooks/use-albums";
import { usePlaylists } from "@/hooks/use-playlists";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { groupByArtist, norm } from "@/lib/recommend";
import { Art } from "@/components/art";
import { Cover } from "@/components/cover";
import { SourceBadges } from "@/components/source-badges";
import { TrackRow } from "@/components/track-row";
import { cn } from "@/lib/utils";
import type { Track } from "@/types/track";

type Filter = "all" | "songs" | "artists" | "albums" | "playlists";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "songs", label: "Songs" },
  { id: "artists", label: "Artists" },
  { id: "albums", label: "Albums" },
  { id: "playlists", label: "Playlists" },
];

const MOODS = [
  { name: "Late Night", art: "fadeaway" },
  { name: "Focus", art: "mix_focus" },
  { name: "Ambient", art: "drift" },
  { name: "Anime OST", art: "mix_anime" },
  { name: "Indie", art: "mix_indie" },
  { name: "Rainy Day", art: "nightwemet" },
];

const NO_TRACKS: Track[] = [];
const NO_ALBUMS: Album[] = [];

type ArtistGroup = { artist: string; tracks: Track[] };

function Section({ title, onMore, children }: { title: string; onMore?: () => void; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-[17px] font-bold tracking-tight">{title}</h2>
        {onMore && (
          <button onClick={onMore} className="text-xs text-warmgray transition-colors hover:text-ivory">
            See all →
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function Shelf({ children }: { children: React.ReactNode }) {
  return <div className="thin-scroll -mx-1 flex gap-3.5 overflow-x-auto px-1 pb-2">{children}</div>;
}

const Grid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">{children}</div>
);

function ArtistCard({ group, compact, onOpen }: { group: ArtistGroup; compact?: boolean; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className={cn(
        "rounded-xl bg-graphite p-3 text-center transition-colors hover:bg-[var(--card-hover)]",
        compact ? "w-[148px] shrink-0" : "w-full"
      )}
    >
      <div className="mx-auto aspect-square w-full overflow-hidden rounded-full border bd">
        <Cover src={group.tracks.find((t) => t.artwork)?.artwork ?? null} seed={group.artist} />
      </div>
      <p className="mt-2.5 truncate text-[12.5px] font-semibold">{group.artist}</p>
      <p className="text-[11px] text-warmgray/80">{group.tracks.length} {group.tracks.length === 1 ? "song" : "songs"}</p>
    </button>
  );
}

function AlbumCard({ album, compact, onOpen }: { album: Album; compact?: boolean; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className={cn(
        "rounded-xl bg-graphite p-2.5 text-left transition-colors hover:bg-[var(--card-hover)]",
        compact ? "w-[148px] shrink-0" : "w-full"
      )}
    >
      <div className="aspect-square overflow-hidden rounded-lg border bd">
        <Cover src={album.artwork} seed={album.id} />
      </div>
      <p className="mt-2.5 truncate text-[12.5px] font-semibold">{album.title}</p>
      <p className="truncate text-[11px] text-warmgray/80">{album.artist} · {album.tracks.length} tracks</p>
      <div className="mt-1.5">
        <SourceBadges sources={[album.source]} />
      </div>
    </button>
  );
}

function PlaylistCard({ id, name, tracks }: { id: string; name: string; tracks: Track[] }) {
  return (
    <Link href={`/playlists/${id}`} className="mix-card block rounded-2xl border bd bg-graphite p-3.5">
      <div className="mb-3 aspect-square overflow-hidden rounded-xl border bd">
        <Cover src={tracks.find((t) => t.artwork)?.artwork ?? null} seed={id} />
      </div>
      <p className="truncate text-sm font-semibold">{name}</p>
      <p className="mt-0.5 text-[11px] text-warmgray/80">{tracks.length} tracks</p>
    </Link>
  );
}

function TrackList({ tracks }: { tracks: Track[] }) {
  return (
    <div className="list-card">
      {tracks.map((_, i) => (
        <TrackRow key={`${tracks[i].id}-${i}`} tracks={tracks} index={i} />
      ))}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="list-card p-8 text-center text-sm text-warmgray">{children}</p>;
}

export default function SearchPage() {
  const text = useUI((s) => s.searchText);
  const setText = useUI((s) => s.setSearchText);
  const playQueue = usePlayer((s) => s.playQueue);

  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [artistSel, setArtistSel] = useState<string | null>(null);
  const [albumSel, setAlbumSel] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 350);
    return () => clearTimeout(t);
  }, [text]);

  useEffect(() => {
    setArtistSel(null);
    setAlbumSel(null);
  }, [q, filter]);

  const searching = q.length >= 2;
  const songsQ = useSearch(q);
  const albumsQ = useAlbumSearch(q);
  const songs = searching ? (songsQ.data ?? NO_TRACKS) : NO_TRACKS;
  const albums = searching ? (albumsQ.data ?? NO_ALBUMS) : NO_ALBUMS;
  const { user, playlists } = usePlaylists();

  const artists = useMemo(() => {
    const nq = norm(q);
    const all = groupByArtist(songs, 1, 40);
    const matched = all.filter((g) => norm(g.artist).includes(nq));
    return { list: matched.length ? matched : all, exact: matched.length > 0 };
  }, [songs, q]);

  const playlistMatches = useMemo(() => {
    const nq = norm(q);
    if (!nq) return [];
    return playlists.filter(
      (p) =>
        norm(p.name).includes(nq) ||
        p.tracks.some((t) => norm(t.title).includes(nq) || norm(t.artist).includes(nq))
    );
  }, [playlists, q]);

  const loading = songsQ.isFetching || albumsQ.isFetching;
  const counts: Partial<Record<Filter, number>> = searching
    ? { songs: songs.length, artists: artists.list.length, albums: albums.length, playlists: playlistMatches.length }
    : {};

  const artistGroup = artistSel ? artists.list.find((g) => norm(g.artist) === norm(artistSel)) : undefined;
  const album = albumSel ? albums.find((a) => `${a.source}:${a.id}` === albumSel) : undefined;

  const header = (
    <div>
      <h1 className="font-display text-2xl font-bold">{searching ? `Results for "${q}"` : "Search"}</h1>
      <p className="mt-1 text-xs text-warmgray">
        {searching ? (loading ? "Searching…" : "Filter by songs, artists, albums or playlists") : "Pick a filter, then type at least 2 letters in the search bar"}
      </p>
      <div role="tablist" aria-label="Search filter" className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors",
              filter === f.id ? "border-ivory bg-ivory text-obsidian" : "bd text-warmgray hover:text-ivory"
            )}
          >
            {f.label}
            {counts[f.id] !== undefined && <span className="ml-1.5 font-mono text-[10px] opacity-70">{counts[f.id]}</span>}
          </button>
        ))}
      </div>
    </div>
  );

  // ---------- Detail artis / album ----------
  if (artistGroup || album) {
    const tracks = artistGroup ? artistGroup.tracks : album!.tracks;
    return (
      <div className="view-enter space-y-6 pb-4">
        <button
          onClick={() => {
            setArtistSel(null);
            setAlbumSel(null);
          }}
          className="inline-flex items-center gap-1 font-mono text-[11px] text-warmgray hover:text-ivory"
        >
          <ChevronLeft size={13} /> Back to results
        </button>
        <div className="flex flex-wrap items-center gap-4">
          <div className={cn("h-24 w-24 shrink-0 overflow-hidden border bd", artistGroup ? "rounded-full" : "rounded-xl")}>
            <Cover
              src={artistGroup ? (tracks.find((t) => t.artwork)?.artwork ?? null) : album!.artwork}
              seed={artistGroup?.artist ?? album!.id}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-warmgray/75">{artistGroup ? "Artist" : "Album"}</p>
            <h1 className="truncate font-display text-2xl font-bold">{artistGroup ? artistGroup.artist : album!.title}</h1>
            <p className="mt-1 text-xs text-warmgray">
              {album ? `${album.artist} · ` : ""}
              {tracks.length} {tracks.length === 1 ? "song" : "songs"}
            </p>
          </div>
          <button
            onClick={() => playQueue(tracks, 0)}
            className="inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-[13px] font-semibold text-obsidian hover:opacity-90"
          >
            <Play size={15} fill="currentColor" /> Play
          </button>
        </div>
        <TrackList tracks={tracks} />
      </div>
    );
  }

  // ---------- Daftar hasil ----------
  return (
    <div className="view-enter space-y-7 pb-4">
      {header}

      {!searching && filter === "all" && (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
          {MOODS.map((m) => (
            <button
              key={m.name}
              onClick={() => setText(m.name.toLowerCase())}
              className="mix-card relative flex h-28 items-end overflow-hidden rounded-2xl border bd p-4 text-left"
            >
              <div className="absolute inset-0">
                <Art name={m.art} />
              </div>
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(23,24,23,0.9), rgba(23,24,23,0.25))" }} />
              <span className="relative z-10 font-display text-lg font-bold">{m.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* ALL */}
      {searching && filter === "all" && (
        <>
          <Section title="Songs" onMore={songs.length > 5 ? () => setFilter("songs") : undefined}>
            {songs.length ? <TrackList tracks={songs.slice(0, 5)} /> : <Empty>{loading ? "Searching…" : "No songs found."}</Empty>}
          </Section>

          {artists.list.length > 0 && (
            <Section title="Artists" onMore={artists.list.length > 6 ? () => setFilter("artists") : undefined}>
              <Shelf>
                {artists.list.slice(0, 8).map((g) => (
                  <ArtistCard key={g.artist} group={g} compact onOpen={() => setArtistSel(g.artist)} />
                ))}
              </Shelf>
            </Section>
          )}

          {albums.length > 0 && (
            <Section title="Albums" onMore={albums.length > 6 ? () => setFilter("albums") : undefined}>
              <Shelf>
                {albums.slice(0, 8).map((a) => (
                  <AlbumCard key={`${a.source}:${a.id}`} album={a} compact onOpen={() => setAlbumSel(`${a.source}:${a.id}`)} />
                ))}
              </Shelf>
            </Section>
          )}

          {playlistMatches.length > 0 && (
            <Section title="Your playlists" onMore={playlistMatches.length > 4 ? () => setFilter("playlists") : undefined}>
              <Grid>
                {playlistMatches.slice(0, 5).map((p) => (
                  <PlaylistCard key={p.id} id={p.id} name={p.name} tracks={p.tracks} />
                ))}
              </Grid>
            </Section>
          )}
        </>
      )}

      {/* SONGS */}
      {filter === "songs" && (searching ? (songs.length ? <TrackList tracks={songs} /> : <Empty>{loading ? "Searching…" : "No songs found. Try a different keyword."}</Empty>) : <Empty>Type at least 2 letters to search songs.</Empty>)}

      {/* ARTISTS */}
      {filter === "artists" &&
        (searching ? (
          artists.list.length ? (
            <>
              {!artists.exact && <p className="text-xs text-warmgray">No artist named &quot;{q}&quot;. Showing artists of matching songs.</p>}
              <Grid>
                {artists.list.map((g) => (
                  <ArtistCard key={g.artist} group={g} onOpen={() => setArtistSel(g.artist)} />
                ))}
              </Grid>
            </>
          ) : (
            <Empty>{loading ? "Searching…" : "No artists found."}</Empty>
          )
        ) : (
          <Empty>Type at least 2 letters to search artists.</Empty>
        ))}

      {/* ALBUMS */}
      {filter === "albums" &&
        (searching ? (
          albums.length ? (
            <Grid>
              {albums.map((a) => (
                <AlbumCard key={`${a.source}:${a.id}`} album={a} onOpen={() => setAlbumSel(`${a.source}:${a.id}`)} />
              ))}
            </Grid>
          ) : (
            <Empty>{loading ? "Searching…" : "No albums found."}</Empty>
          )
        ) : (
          <Empty>Type at least 2 letters to search albums.</Empty>
        ))}

      {/* PLAYLISTS */}
      {filter === "playlists" &&
        (!user ? (
          <Empty>
            <Link href="/login" className="text-ivory underline">Sign in</Link> to search your playlists.
          </Empty>
        ) : !searching ? (
          <Empty>Type at least 2 letters to search your playlists.</Empty>
        ) : playlistMatches.length ? (
          <Grid>
            {playlistMatches.map((p) => (
              <PlaylistCard key={p.id} id={p.id} name={p.name} tracks={p.tracks} />
            ))}
          </Grid>
        ) : (
          <Empty>No playlists match &quot;{q}&quot;.</Empty>
        ))}
    </div>
  );
}