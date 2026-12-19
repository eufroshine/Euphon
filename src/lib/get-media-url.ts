
export async function getMediaUrl(
  key: string | null
): Promise<string | null> {
  if (!key) return null;

  const res = await fetch("/api/media/sign", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ key }),
  });

  const json = await res.json();

  if (!res.ok) {
    throw new Error(
      json.error ?? "Gagal mengambil media."
    );
  }

  return json.signedUrl as string;
}
