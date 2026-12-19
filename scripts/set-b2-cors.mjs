
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env");

loadEnvConfig(process.cwd());

const {
  B2_KEY_ID,
  B2_APP_KEY,
  B2_BUCKET,
} = process.env;

const ORIGIN = "http://localhost:3000";
const RULE_NAME = "euphon-local-upload";

async function main() {
  // Validasi konfigurasi
  if (!B2_KEY_ID || !B2_APP_KEY || !B2_BUCKET) {
    throw new Error("Konfigurasi B2 di .env.local belum lengkap.");
  }

  // 1. Autentikasi
  console.log("Menghubungkan ke Backblaze B2...");

  const credentials = Buffer.from(
    `${B2_KEY_ID}:${B2_APP_KEY}`
  ).toString("base64");

  const authResponse = await fetch(
    "https://api.backblazeb2.com/b2api/v4/b2_authorize_account",
    {
      headers: {
        Authorization: `Basic ${credentials}`,
      },
    }
  );

  const auth = await authResponse.json();

  if (!authResponse.ok) {
    throw new Error(`Autentikasi gagal: ${JSON.stringify(auth)}`);
  }

  // PERBAIKAN: API URL berada di apiInfo.storageApi
  const apiUrl = auth.apiInfo?.storageApi?.apiUrl;
  const authorizationToken = auth.authorizationToken;
  const accountId = auth.accountId;

  if (!apiUrl || !authorizationToken || !accountId) {
    throw new Error(
      `Respons autentikasi tidak lengkap: ${JSON.stringify({
        apiUrl,
        hasToken: Boolean(authorizationToken),
        hasAccountId: Boolean(accountId),
      })}`
    );
  }

  console.log("Autentikasi berhasil.");

  // Helper Native API
  async function b2Request(endpoint, body) {
    const response = await fetch(
      `${apiUrl}/b2api/v4/${endpoint}`,
      {
        method: "POST",
        headers: {
          Authorization: authorizationToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        `${endpoint}: ${JSON.stringify(data)}`
      );
    }

    return data;
  }

  // 2. Cari bucket
  console.log(`Mencari bucket ${B2_BUCKET}...`);

  const bucketResult = await b2Request("b2_list_buckets", {
    accountId,
    bucketName: B2_BUCKET,
  });

  const bucket = bucketResult.buckets?.find(
    (item) => item.bucketName === B2_BUCKET
  );

  if (!bucket) {
    throw new Error(`Bucket ${B2_BUCKET} tidak ditemukan.`);
  }

  console.log("Bucket ditemukan:", bucket.bucketName);

  // 3. Pertahankan CORS rules yang sudah ada
  const existingRules = bucket.corsRules ?? [];

  const newRule = {
    corsRuleName: RULE_NAME,
    allowedOrigins: [ORIGIN],
    allowedOperations: [
        "b2_upload_file",
        "b2_download_file_by_id",
        "b2_download_file_by_name",
        "s3_put",
    ],
    allowedHeaders: ["*"],
    exposeHeaders: ["ETag", "x-bz-content-sha1"],
    maxAgeSeconds: 3600,
  };

  const corsRules = [
    ...existingRules.filter(
      (rule) => rule.corsRuleName !== RULE_NAME
    ),
    newRule,
  ];

  // 4. Update CORS melalui B2 Native API
  console.log("Memperbarui CORS rules...");

  const updated = await b2Request("b2_update_bucket", {
    accountId,
    bucketId: bucket.bucketId,
    corsRules,
  });

  console.log("\nCORS berhasil diperbarui!");
  console.log("Bucket:", updated.bucketName);
  console.log(
    JSON.stringify(updated.corsRules, null, 2)
  );
}

main().catch((error) => {
  console.error("\nGAGAL:", error.message);
  process.exitCode = 1;
});
