import { create } from "zustand";
import type { Track } from "@/types/track";

interface PlayerState {
  queue: Track[];
  index: number;
  isPlaying: boolean;
  volume: number;
  progress: number;
  duration: number;
  seekRequest: number | null;
  playQueue: (tracks: Track[], index: number) => void;
  toggle: () => void;
  setPlaying: (v: boolean) => void;
  next: () => void;
  prev: () => void;
  setVolume: (v: number) => void;
  setProgress: (progress: number, duration: number) => void;
  seek: (seconds: number) => void;
  clearSeek: () => void;
}

export const usePlayer = create<PlayerState>((set, get) => ({
  queue: [],
  index: -1,
  isPlaying: false,
  volume: 0.8,
  progress: 0,
  duration: 0,
  seekRequest: null,

  playQueue: (tracks, index) =>
    set({ queue: tracks, index, isPlaying: true, progress: 0, duration: 0 }),

  toggle: () => {
    if (get().index >= 0) set({ isPlaying: !get().isPlaying });
  },
  setPlaying: (v) => set({ isPlaying: v }),

  next: () => {
    const { index, queue } = get();
    if (index < queue.length - 1) set({ index: index + 1, isPlaying: true, progress: 0 });
    else set({ isPlaying: false });
  },
  prev: () => {
    const { index, progress } = get();
    if (progress > 3 || index <= 0) set({ seekRequest: 0 });
    else set({ index: index - 1, isPlaying: true, progress: 0 });
  },

  setVolume: (volume) => set({ volume }),
  setProgress: (progress, duration) => set({ progress, duration }),
  seek: (seconds) => set({ seekRequest: seconds }),
  clearSeek: () => set({ seekRequest: null }),
}));

export const selectCurrentTrack = (s: PlayerState) => s.queue[s.index] ?? null;
