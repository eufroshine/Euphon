import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "./use-user";
import type { Source, Track } from "@/types/track";

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toTrack = (r: any): Track => ({
  id: r.track_id,
  title: r.title,
  artist: r.artist,
  artwork: r.artwork,
  duration: r.duration,
  source: r.source as Source,
  sources: [r.source as Source],
});

const toRow = (playlistId: string, t: Track) => ({
  playlist_id: playlistId,
  track_id: t.id,
  title: t.title,
  artist: t.artist,
  artwork: t.artwork,
  duration: Math.round(t.duration),
  source: t.source,
});

export function usePlaylists() {
  const { data: user } = useUser();
  const qc = useQueryClient();
  const key = ["playlists", user?.id];

  const query = useQuery({
    queryKey: key,
    enabled: !!user,
    queryFn: async (): Promise<Playlist[]> => {
      const { data, error } = await createClient()
        .from("playlists")
        .select("id,name,created_at,playlist_tracks(track_id,title,artist,artwork,duration,source,added_at)")
        .order("created_at", { ascending: true });
      if (error) throw error;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (data ?? []).map((p: any) => ({
        id: p.id,
        name: p.name,
        tracks: [...(p.playlist_tracks ?? [])]
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .sort((a: any, b: any) => String(a.added_at).localeCompare(String(b.added_at)))
          .map(toTrack),
      }));
    },
  });

  const playlists = query.data ?? [];
  const refresh = () => qc.invalidateQueries({ queryKey: key });

  async function create(name: string, tracks: Track[] = []): Promise<string> {
    if (!user) throw new Error("login");
    const supabase = createClient();
    const { data, error } = await supabase.from("playlists").insert({ user_id: user.id, name }).select("id").single();
    if (error) throw error;

    const unique = [...new Map(tracks.map((t) => [t.id, t])).values()];
    if (unique.length) {
      const { error: e2 } = await supabase.from("playlist_tracks").insert(unique.map((t) => toRow(data.id, t)));
      if (e2) throw e2;
    }
    await refresh();
    return data.id as string;
  }

  async function remove(id: string) {
    const { error } = await createClient().from("playlists").delete().eq("id", id);
    if (error) throw error;
    await refresh();
  }

  /** Menambah lagu ke playlist, atau mengeluarkannya jika sudah ada. Mengembalikan true jika ditambahkan. */
  async function toggleTrack(playlistId: string, track: Track): Promise<boolean> {
    const supabase = createClient();
    const has = playlists.find((p) => p.id === playlistId)?.tracks.some((t) => t.id === track.id);
    if (has) {
      const { error } = await supabase.from("playlist_tracks").delete().eq("playlist_id", playlistId).eq("track_id", track.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("playlist_tracks").insert(toRow(playlistId, track));
      if (error) throw error;
    }
    await refresh();
    return !has;
  }

  return { user, playlists, isLoading: query.isLoading, create, remove, toggleTrack };
}