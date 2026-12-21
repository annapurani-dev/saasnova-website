import { NextResponse } from "next/server";
import {
  getAllPublishedPages,
  getPublishedPageBySlug,
} from "@/server/queries/publicContent";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (slug) {
      const page = await getPublishedPageBySlug(slug);
      if (!page) {
        return NextResponse.json({ error: "Page not found" }, { status: 404 });
      }
      return NextResponse.json({ page });
    }

    const pages = await getAllPublishedPages();
    return NextResponse.json({ pages });
  } catch {
    return NextResponse.json(
      { error: "Unable to load site pages." },
      { status: 500 }
    );
  }
}
