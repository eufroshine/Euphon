import type { Track } from "./track";

export interface Album {
  id: string;
  source: "jamendo" | "euphon";
  title: string;
  artist: string;
  artwork: string | null;
  tracks: Track[];
}