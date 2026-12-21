import { NextResponse } from "next/server";
import { getPublishedMediaAssets } from "@/server/queries/publicContent";
import type { MediaCategory } from "@/generated/prisma/enums";

const VALID_CATEGORIES = new Set<MediaCategory>([
  "client_logos",
  "cloud_partners",
  "strategic_alliances",
  "headshots",
  "event_media",
  "brand_badges",
]);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryParam = searchParams.get("category") as MediaCategory | null;

    if (categoryParam && !VALID_CATEGORIES.has(categoryParam)) {
      return NextResponse.json(
        { error: "Invalid media category." },
        { status: 400 }
      );
    }

    const assets = await getPublishedMediaAssets(categoryParam ?? undefined);
    return NextResponse.json({ assets });
  } catch {
    return NextResponse.json(
      { error: "Unable to load media assets." },
      { status: 500 }
    );
  }
}
