import { create } from "zustand";
import type { Track } from "@/types/track";

export interface Mix {
  title: string;
  subtitle?: string;
  art?: string; // kunci ilustrasi (opsional); tanpa ini dipakai artwork lagu
  tracks: Track[];
}

export const useMix = create<{ current: Mix | null; open: (m: Mix) => void }>((set) => ({
  current: null,
  open: (current) => set({ current }),
}));