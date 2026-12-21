import { NextResponse, type NextRequest } from "next/server";
import { searchAlbums } from "@/lib/albums";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json([]);
  try {
    return NextResponse.json(await searchAlbums(q));
  } catch (e) {
    console.error("[albums]", e);
    return NextResponse.json({ error: "Pencarian album gagal" }, { status: 502 });
  }
}