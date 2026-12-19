import { NextResponse, type NextRequest } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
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

const LIMITS = {
  audio: 60 * 1024 * 1024,
  cover: 5 * 1024 * 1024,
} as const;

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const admins = (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);

    if (!user?.email || !admins.includes(user.email.toLowerCase())) {
      return NextResponse.json(
        { error: "Hanya admin yang boleh mengunggah." },
        { status: 403 }
      );
    }

    const body = (await req.json()) as {
      filename?: unknown;
      contentType?: unknown;
      kind?: unknown;
      size?: unknown;
    };

    const { filename, contentType, kind, size } = body;

    if (kind !== "audio" && kind !== "cover") {
      return NextResponse.json(
        { error: "Jenis file tidak valid." },
        { status: 400 }
      );
    }

    if (
      typeof contentType !== "string" ||
      !contentType.startsWith(kind === "audio" ? "audio/" : "image/")
    ) {
      return NextResponse.json(
        { error: "Tipe file tidak sesuai." },
        { status: 400 }
      );
    }

    if (typeof size !== "number" || size <= 0 || size > LIMITS[kind]) {
      return NextResponse.json(
        { error: "Ukuran file tidak valid atau terlalu besar." },
        { status: 400 }
      );
    }

    const safeName = String(filename ?? "file")
      .toLowerCase()
      .replace(/[^a-z0-9.]+/g, "-")
      .slice(-80);

    const key = `${
      kind === "audio" ? "audio" : "covers"
    }/${crypto.randomUUID()}-${safeName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.B2_BUCKET!,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(s3, command, {
      expiresIn: 600,
    });

    return NextResponse.json({
      uploadUrl,
      key,
    });
  } catch (error) {
    console.error("B2 PRESIGN ERROR:", error);

    return NextResponse.json(
      { error: "Gagal membuat upload URL." },
      { status: 500 }
    );
  }
}