import { NextResponse } from "next/server";
import { getCoverUrl } from "@/lib/euphon";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = await getCoverUrl(id);
  if (!url) return new NextResponse("Cover tidak ditemukan", { status: 404 });
  return NextResponse.redirect(url, { status: 302, headers: { "Cache-Control": "private, max-age=600" } });
}