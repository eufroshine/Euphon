export type Source = "audius" | "jamendo" | "euphon" | "openverse" | "archive";

export interface Track {
  id: string;
  title: string;
  artist: string;
  artwork: string | null;
  duration: number;   // detik
  source: Source;     // sumber yang dipakai untuk memutar
  sources: Source[];  // semua sumber yang punya lagu ini (untuk label)
  license?: string;   // mis. "CC BY 4.0" (opsional)
  genre?: string;      // untuk rekomendasi (Audius / Jamendo)
  artists?: string[];  // daftar artis (duet) bila tersedia
  album?: string;
}