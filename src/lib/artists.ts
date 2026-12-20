export const MAX_ARTISTS = 10;

/** Teks tampilan: "A, B" */
export const joinArtists = (artists: string[]) =>
  artists.map((s) => s.trim()).filter(Boolean).join(", ");

/** Memvalidasi daftar artis dari klien; null jika tidak valid. */
export function cleanArtists(input: unknown): string[] | null {
  if (!Array.isArray(input)) return null;
  const out: string[] = [];
  for (const v of input) {
    const s = String(v ?? "").trim();
    if (!s || s.length > 100) return null;
    if (!out.some((x) => x.toLowerCase() === s.toLowerCase())) out.push(s);
  }
  return out.length >= 1 && out.length <= MAX_ARTISTS ? out : null;
}