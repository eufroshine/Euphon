import { NextResponse, type NextRequest } from "next/server";
import { getStreamUrl as audiusUrl } from "@/lib/audius";
import { getStreamUrl as jamendoUrl } from "@/lib/jamendo";
import { getStreamUrl as euphonUrl } from "@/lib/euphon";
import { getStreamUrl as openverseUrl } from "@/lib/openverse";
import { getStreamUrl as archiveUrl } from "@/lib/archive";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const source = req.nextUrl.searchParams.get("source");

    let url: string | null;

    if (source === "jamendo") {
      url = await jamendoUrl(id);
    } else if (source === "euphon") {
      url = await euphonUrl(id);
    } else if (source === "openverse") {
      url = await openverseUrl(id);
    } else if (source === "archive") {
      url = await archiveUrl(id);
    } else {
      url = await audiusUrl(id);
    }

    if (!url) {
      return new NextResponse("Lagu tidak ditemukan", {
        status: 404,
      });
    }

    return NextResponse.redirect(url);
  } catch (error) {
    console.error("[stream]", source(req), error);

    return new NextResponse("Gagal memuat audio", {
      status: 502,
    });
  }
}

function source(req: NextRequest) {
  return req.nextUrl.searchParams.get("source") ?? "audius";
}