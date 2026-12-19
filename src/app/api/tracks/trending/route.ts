import { NextResponse } from "next/server";
import { getTrending } from "@/lib/catalog";

export async function GET() {
  try {
    return NextResponse.json(await getTrending());
  } catch (e) {
    console.error("[trending]", e);
    return NextResponse.json({ error: "Gagal memuat lagu populer" }, { status: 502 });
  }
}