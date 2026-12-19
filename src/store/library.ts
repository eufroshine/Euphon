import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Track } from "@/types/track";

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
}

export const usePlaylists = create<{
  playlists: Playlist[];
  create: (name: string, tracks: Track[]) => string;
  remove: (id: string) => void;
  /** Menambah lagu ke playlist, atau menghapusnya jika sudah ada. Mengembalikan true jika ditambahkan. */
  toggleTrack: (id: string, track: Track) => boolean;
}>()(
  persist(
    (set, get) => ({
      playlists: [],
      create: (name, tracks) => {
        const id = crypto.randomUUID();
        set((s) => ({ playlists: [...s.playlists, { id, name, tracks }] }));
        return id;
      },
      remove: (id) => set((s) => ({ playlists: s.playlists.filter((p) => p.id !== id) })),
      toggleTrack: (id, track) => {
        const pl = get().playlists.find((p) => p.id === id);
        if (!pl) return false;
        const has = pl.tracks.some((t) => t.id === track.id);
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id !== id
              ? p
              : { ...p, tracks: has ? p.tracks.filter((t) => t.id !== track.id) : [...p.tracks, track] }
          ),
        }));
        return !has;
      },
    }),
    { name: "euphon-playlists", skipHydration: true }
  )
);

export const useHistory = create<{ recent: Track[]; push: (t: Track) => void }>()(
  persist(
    (set) => ({
      recent: [],
      push: (t) => set((s) => ({ recent: [t, ...s.recent.filter((x) => x.id !== t.id)].slice(0, 8) })),
    }),
    { name: "euphon-history", skipHydration: true }
  )
);