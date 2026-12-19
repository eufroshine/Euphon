import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "green" | "neutral";

interface UIState {
  theme: Theme;
  leftOpen: boolean;
  rightOpen: boolean;
  vinylOpen: boolean;
  playlistModal: boolean;
  searchText: string;
  toasts: { id: number; msg: string }[];
  toggleTheme: () => void;
  setLeftOpen: (v: boolean) => void;
  setRightOpen: (v: boolean) => void;
  setVinylOpen: (v: boolean) => void;
  setPlaylistModal: (v: boolean) => void;
  setSearchText: (v: string) => void;
  toast: (msg: string) => void;
}

let toastId = 0;

export const useUI = create<UIState>()(
  persist(
    (set) => ({
      theme: "green",
      leftOpen: false,
      rightOpen: false,
      vinylOpen: false,
      playlistModal: false,
      searchText: "",
      toasts: [],
      toggleTheme: () => set((s) => ({ theme: s.theme === "green" ? "neutral" : "green" })),
      setLeftOpen: (leftOpen) => set({ leftOpen }),
      setRightOpen: (rightOpen) => set({ rightOpen }),
      setVinylOpen: (vinylOpen) => set({ vinylOpen }),
      setPlaylistModal: (playlistModal) => set({ playlistModal }),
      setSearchText: (searchText) => set({ searchText }),
      toast: (msg) => {
        const id = ++toastId;
        set((s) => ({ toasts: [...s.toasts, { id, msg }] }));
        setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2200);
      },
    }),
    { name: "euphon-ui", partialize: (s) => ({ theme: s.theme }), skipHydration: true }
  )
);