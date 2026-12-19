
import { createClient } from "@supabase/supabase-js";
import {
  S3Client,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { Track } from "@/types/track";

// Supabase: membaca metadata lagu
function db() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
}

// Backblaze B2: membuat URL download sementara
const s3 = new S3Client({
  region: process.env.B2_REGION!,
  endpoint: process.env.B2_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.B2_KEY_ID!,
    secretAccessKey: process.env.B2_APP_KEY!,
  },
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

interface Row {
  id: string;
  title: string;
  artist: string;
  audio_url: string;
  cover_url: string | null;
  duration: number;
}

function toTrack(r: Row): Track {
  return {
    id: r.id,
    title: r.title,
    artist: r.artist,
    artwork: r.cover_url,
    duration: r.duration ?? 0,
    source: "euphon",
    sources: ["euphon"],
  };
}

export async function getTrending(): Promise<Track[]> {
  const { data, error } = await db()
    .from("songs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(24);

  if (error) throw error;

  return (data ?? []).map(toTrack);
}

export async function searchTracks(
  query: string
): Promise<Track[]> {
  const q = query.replace(/[,()%*\\]/g, " ").trim();

  if (!q) return [];

  const { data, error } = await db()
    .from("songs")
    .select("*")
    .or(`title.ilike.%${q}%,artist.ilike.%${q}%`)
    .limit(24);

  if (error) throw error;

  return (data ?? []).map(toTrack);
}

// Mengambil object key dari Supabase lalu membuat presigned GET URL
export async function getStreamUrl(
  id: string
): Promise<string | null> {
  try {
    const { data, error } = await db()
      .from("songs")
      .select("audio_url")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("[euphon stream] Supabase error:", error);
      return null;
    }

    const key = data?.audio_url;

    if (!key) return null;

    const command = new GetObjectCommand({
      Bucket: process.env.B2_BUCKET!,
      Key: key,
    });

    // URL berlaku selama 1 jam
    return await getSignedUrl(s3, command, {
      expiresIn: 3600,
    });
  } catch (error) {
    console.error("[euphon stream] B2 error:", error);
    return null;
  }
}
