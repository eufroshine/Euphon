"use client";

import { useEffect, useRef } from "react";
import { usePlayer, selectCurrentTrack } from "@/store/player";

/** Satu-satunya elemen <audio> di aplikasi; dikendalikan oleh Zustand store. */
export function AudioEngine() {
  const ref = useRef<HTMLAudioElement>(null);
  const track = usePlayer(selectCurrentTrack);
  const { isPlaying, volume, seekRequest, setPlaying, setProgress, next, clearSeek } = usePlayer();

  useEffect(() => {
    const a = ref.current;
    if (!a || !track) return;
    a.src = `/api/stream/${track.id}?source=${track.source}`;
    a.load();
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
    if (seekRequest !== null && ref.current) {
      ref.current.currentTime = seekRequest;
      clearSeek();
    }
  }, [seekRequest, clearSeek]);

  return (
    <audio
      ref={ref}
      preload="auto"
      onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime, e.currentTarget.duration || 0)}
      onLoadedMetadata={(e) => setProgress(0, e.currentTarget.duration || 0)}
      onEnded={next}
    />
  );
}