import { NextResponse, type NextRequest } from "next/server";
import { searchTracks } from "@/lib/catalog";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json([]);
  try {
    return NextResponse.json(await searchTracks(q));
  } catch (e) {
    console.error("[search]", e);
    return NextResponse.json({ error: "Pencarian gagal" }, { status: 502 });
  }
}