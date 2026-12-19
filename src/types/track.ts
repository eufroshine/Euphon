export type Source = "audius" | "jamendo";

export interface Track {
  id: string;
  title: string;
  artist: string;
  artwork: string | null;
  duration: number;
  source: Source;     // sumber yang dipakai untuk memutar
  sources: Source[];  // semua sumber yang punya lagu ini (untuk label)
}