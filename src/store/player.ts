import { create } from "zustand";
import type { Track } from "@/types/track";

export type Repeat = "off" | "all" | "one";

interface PlayerState {
  queue: Track[];
  index: number;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeat: Repeat;
  progress: number;
  duration: number;
  seekRequest: number | null;
  playQueue: (tracks: Track[], index: number) => void;
  toggle: () => void;
  setPlaying: (v: boolean) => void;
  next: () => void;
  prev: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  removeFromQueue: (i: number) => void;
  setProgress: (progress: number, duration: number) => void;
  seek: (seconds: number) => void;
  clearSeek: () => void;
}

export const usePlayer = create<PlayerState>((set, get) => ({
  queue: [],
  index: -1,
  isPlaying: false,
  volume: 0.8,
  isMuted: false,
  shuffle: false,
  repeat: "off",
  progress: 0,
  duration: 0,
  seekRequest: null,

  playQueue: (tracks, index) => set({ queue: tracks, index, isPlaying: true, progress: 0, duration: 0 }),
  toggle: () => {
    if (get().index >= 0) set({ isPlaying: !get().isPlaying });
  },
  setPlaying: (v) => set({ isPlaying: v }),

  next: () => {
    const { index, queue, shuffle, repeat } = get();
    if (!queue.length) return;
    const go = (i: number) => set({ index: i, isPlaying: true, progress: 0 });
    if (shuffle && queue.length > 1) {
      let n = index;
      while (n === index) n = Math.floor(Math.random() * queue.length);
      return go(n);
    }
    if (index < queue.length - 1) go(index + 1);
    else if (repeat === "all") go(0);
    else set({ isPlaying: false });
  },
  prev: () => {
    const { index, progress, queue } = get();
    if (progress > 3 || index <= 0) set({ seekRequest: 0 });
    else set({ index: Math.min(index - 1, queue.length - 1), isPlaying: true, progress: 0 });
  },

  toggleShuffle: () => set({ shuffle: !get().shuffle }),
  cycleRepeat: () => {
    const order: Repeat[] = ["off", "all", "one"];
    set({ repeat: order[(order.indexOf(get().repeat) + 1) % order.length] });
  },
  setVolume: (volume) => set({ volume, isMuted: volume === 0 }),
  toggleMute: () => set({ isMuted: !get().isMuted }),
  removeFromQueue: (i) =>
    set((s) => ({ queue: s.queue.filter((_, k) => k !== i), index: i < s.index ? s.index - 1 : s.index })),

  setProgress: (progress, duration) => set({ progress, duration }),
  seek: (seconds) => set({ seekRequest: seconds }),
  clearSeek: () => set({ seekRequest: null }),
}));

export const selectCurrentTrack = (s: PlayerState) => s.queue[s.index] ?? null;