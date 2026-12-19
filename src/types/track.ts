export type Source = "audius" | "jamendo" | "euphon";

export interface Track {
  id: string;
  title: string;
  artist: string;
  artwork: string | null;
  duration: number;   // detik
  source: Source;     // sumber yang dipakai untuk memutar
  sources: Source[];  // semua sumber yang punya lagu ini (untuk label)
}