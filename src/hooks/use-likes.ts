import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "./use-user";
import type { Source, Track } from "@/types/track";

export function useLikes() {
  const { data: user } = useUser();
  const qc = useQueryClient();
  const key = ["likes", user?.id];

  const query = useQuery({
    queryKey: key,
    enabled: !!user,
    queryFn: async (): Promise<Track[]> => {
      const { data, error } = await createClient()
        .from("liked_tracks")
        .select("track_id,title,artist,artwork,duration,source")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((r) => ({
        id: r.track_id,
        title: r.title,
        artist: r.artist,
        artwork: r.artwork,
        duration: r.duration,
        source: r.source as Source,
        sources: [r.source as Source],
      }));
    },
  });

  const toggle = useMutation({
    mutationFn: async (track: Track) => {
      if (!user) throw new Error("login");
      const supabase = createClient();
      const liked = query.data?.some((t) => t.id === track.id);
      if (liked) {
        await supabase.from("liked_tracks").delete().eq("track_id", track.id);
      } else {
        await supabase.from("liked_tracks").insert({
          user_id: user.id,
          track_id: track.id,
          title: track.title,
          artist: track.artist,
          artwork: track.artwork,
          duration: Math.round(track.duration),
          source: track.source,
        });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  return {
    user,
    likes: query.data ?? [],
    isLoading: query.isLoading,
    isLiked: (id: string) => !!query.data?.some((t) => t.id === id),
    toggle: toggle.mutate,
  };
}