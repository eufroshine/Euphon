"use client";

import { useEffect, useRef } from "react";
import { usePlayer, selectCurrentTrack } from "@/store/player";
import { useHistory } from "@/store/library";
import { useUI } from "@/store/ui";
import { useUser } from "@/hooks/use-user";
import { createClient } from "@/lib/supabase/client";

/** Satu-satunya elemen <audio>; dikendalikan oleh store pemutar. */
export function AudioEngine() {
  const ref = useRef<HTMLAudioElement>(null);
  const counted = useRef<string | null>(null);
  const { data: user } = useUser();
  const track = usePlayer(selectCurrentTrack);
  const { isPlaying, volume, isMuted, seekRequest, setPlaying, setProgress, next, clearSeek } = usePlayer();

  useEffect(() => {
    const a = ref.current;
    if (!a || !track) return;
    counted.current = null;
    a.src = `/api/stream/${track.id}?source=${track.source}`;
    a.load();
    useHistory.getState().push(track);
    if (usePlayer.getState().isPlaying) a.play().catch(() => setPlaying(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track?.id]);

  useEffect(() => {
    const a = ref.current;
    if (!a || !track) return;
    if (isPlaying) a.play().catch(() => setPlaying(false));
    else a.pause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying]);

  useEffect(() => {
    if (ref.current) ref.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (ref.current) ref.current.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    if (seekRequest !== null && ref.current) {
      ref.current.currentTime = seekRequest;
      clearSeek();
    }
  }, [seekRequest, clearSeek]);

  /** Dihitung sebagai "didengar" setelah 30 detik (atau setengah durasi untuk lagu pendek). */
  function maybeLogPlay(a: HTMLAudioElement) {
    const { queue, index } = usePlayer.getState();
    const t = queue[index];
    if (!t || !user || counted.current === t.id) return;
    if (a.currentTime < Math.min(30, (a.duration || 60) / 2)) return;
    counted.current = t.id;

    createClient()
      .from("play_history")
      .insert({
        user_id: user.id,
        track_id: t.id,
        title: t.title,
        artist: t.artist,
        artwork: t.artwork,
        duration: Math.round(t.duration || a.duration || 0),
        source: t.source,
        genre: t.genre ?? null,
      })
      .then(({ error }) => {
        if (error) console.error("[play_history]", error.message);
      });
  }

  function onEnded() {
    const { repeat, queue } = usePlayer.getState();
    const a = ref.current;
    if (a && (repeat === "one" || (repeat === "all" && queue.length === 1))) {
      counted.current = null;
      a.currentTime = 0;
      a.play().catch(() => setPlaying(false));
    } else next();
  }

  return (
    <audio
      ref={ref}
      preload="auto"
      onTimeUpdate={(e) => {
        setProgress(e.currentTarget.currentTime, e.currentTarget.duration || 0);
        maybeLogPlay(e.currentTarget);
      }}
      onLoadedMetadata={(e) => setProgress(0, e.currentTarget.duration || 0)}
      onEnded={onEnded}
      onError={() => {
        useUI.getState().toast("This track can't be played right now");
        setPlaying(false);
      }}
    />
  );
}