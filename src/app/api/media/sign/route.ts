
import { NextResponse, type NextRequest } from "next/server";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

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

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const { key } = await req.json();

    if (typeof key !== "string" || !key.trim()) {
      return NextResponse.json(
        { error: "Object key tidak valid." },
        { status: 400 }
      );
    }

    const allowed =
      key.startsWith("audio/") || key.startsWith("covers/");

    if (!allowed || key.includes("..") || key.startsWith("/")) {
      return NextResponse.json(
        { error: "Akses file tidak diizinkan." },
        { status: 403 }
      );
    }

    const command = new GetObjectCommand({
      Bucket: process.env.B2_BUCKET!,
      Key: key,
    });

    const signedUrl = await getSignedUrl(s3, command, {
      expiresIn: 3600,
    });

    return NextResponse.json({
      signedUrl,
      expiresIn: 3600,
    });
  } catch (error) {
    console.error("B2 SIGN ERROR:", error);

    return NextResponse.json(
      { error: "Gagal membuat URL media." },
      { status: 500 }
    );
  }
}
