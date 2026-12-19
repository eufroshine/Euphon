// Server-side only: akses Backblaze B2 lewat S3-compatible API
import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectVersionsCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const bucket = () => process.env.B2_BUCKET!;

export const s3 = new S3Client({
  region: process.env.B2_REGION!,
  endpoint: process.env.B2_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.B2_KEY_ID!,
    secretAccessKey: process.env.B2_APP_KEY!,
  },
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

export function signedGetUrl(key: string, expiresIn = 3600) {
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: bucket(), Key: key }), { expiresIn });
}

/**
 * Menghapus file beserta semua versinya.
 * Return true jika terhapus permanen, false jika hanya disembunyikan (gagal mendaftar versi).
 */
export async function deleteB2Object(key: string): Promise<boolean> {
  let versions: { Key?: string; VersionId?: string }[] | null = null;

  try {
    const list = await s3.send(new ListObjectVersionsCommand({ Bucket: bucket(), Prefix: key }));
    versions = [...(list.Versions ?? []), ...(list.DeleteMarkers ?? [])].filter(
      (v) => v.Key === key && v.VersionId
    );
  } catch (e) {
    console.error("[b2] gagal mendaftar versi:", e);
  }

  if (versions) {
    for (const v of versions) {
      await s3.send(new DeleteObjectCommand({ Bucket: bucket(), Key: key, VersionId: v.VersionId }));
    }
    return true;
  }

  // Cadangan: tanpa versionId B2 hanya menyembunyikan file
  await s3.send(new DeleteObjectCommand({ Bucket: bucket(), Key: key }));
  return false;
}