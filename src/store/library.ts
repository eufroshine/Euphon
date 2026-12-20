import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Track } from "@/types/track";

export const useHistory = create<{ recent: Track[]; push: (t: Track) => void }>()(
  persist(
    (set) => ({
      recent: [],
      push: (t) => set((s) => ({ recent: [t, ...s.recent.filter((x) => x.id !== t.id)].slice(0, 8) })),
    }),
    { name: "euphon-history", skipHydration: true }
  )
);