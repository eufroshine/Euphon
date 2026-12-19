/** Meminta presigned URL lalu mengunggah file langsung ke B2. Mengembalikan object key. */
export async function uploadFile(file: File, kind: "audio" | "cover"): Promise<string> {
  const res = await fetch("/api/upload/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: file.name, contentType: file.type, kind, size: file.size }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Gagal menyiapkan upload.");

  const put = await fetch(json.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!put.ok) throw new Error(`Upload ke Backblaze gagal. HTTP ${put.status}`);

  return json.key as string;
}

export function getDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const url = URL.createObjectURL(file);
    audio.preload = "metadata";
    audio.src = url;
    audio.onloadedmetadata = () => {
      resolve(Math.round(audio.duration) || 0);
      URL.revokeObjectURL(url);
    };
    audio.onerror = () => {
      resolve(0);
      URL.revokeObjectURL(url);
    };
  });
}