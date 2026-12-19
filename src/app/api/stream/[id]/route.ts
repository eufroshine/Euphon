import { NextResponse, type NextRequest } from "next/server";
import { getStreamUrl as audiusUrl } from "@/lib/audius";
import { getStreamUrl as jamendoUrl } from "@/lib/jamendo";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const source = req.nextUrl.searchParams.get("source");
  const url = source === "jamendo" ? await jamendoUrl(id) : audiusUrl(id);
  if (!url) return new NextResponse("Lagu tidak ditemukan", { status: 404 });
  return NextResponse.redirect(url);
}