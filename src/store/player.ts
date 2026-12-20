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
  enqueue: (track: Track) => void;
  playNext: (track: Track) => void;
  moveInQueue: (from: number, to: number) => void;
  clearQueue: () => void;
  removeFromQueue: (i: number) => void;
  toggle: () => void;
  setPlaying: (v: boolean) => void;
  next: () => void;
  prev: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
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

  // Menambah ke akhir antrean. Jika antrean kosong, langsung diputar.
  enqueue: (track) => {
    const { queue } = get();
    if (!queue.length) return set({ queue: [track], index: 0, isPlaying: true, progress: 0, duration: 0 });
    set({ queue: [...queue, track] });
  },

  // Menyisipkan tepat setelah lagu yang sedang diputar.
  playNext: (track) => {
    const { queue, index } = get();
    if (!queue.length) return set({ queue: [track], index: 0, isPlaying: true, progress: 0, duration: 0 });
    const at = index + 1;
    set({ queue: [...queue.slice(0, at), track, ...queue.slice(at)] });
  },

  moveInQueue: (from, to) => {
    const { queue, index } = get();
    if (from === to || from < 0 || to < 0 || from >= queue.length || to >= queue.length) return;
    const next = [...queue];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);

    let i = index;
    if (from === index) i = to;
    else if (from < index && to >= index) i = index - 1;
    else if (from > index && to <= index) i = index + 1;
    set({ queue: next, index: i });
  },

  // Mengosongkan antrean, hanya lagu yang sedang diputar yang dipertahankan.
  clearQueue: () => {
    const { queue, index } = get();
    const cur = queue[index];
    set(cur ? { queue: [cur], index: 0 } : { queue: [], index: -1 });
  },

  removeFromQueue: (i) =>
    set((s) => ({ queue: s.queue.filter((_, k) => k !== i), index: i < s.index ? s.index - 1 : s.index })),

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

  setProgress: (progress, duration) => set({ progress, duration }),
  seek: (seconds) => set({ seekRequest: seconds }),
  clearSeek: () => set({ seekRequest: null }),
}));

export const selectCurrentTrack = (s: PlayerState) => s.queue[s.index] ?? null;