import { NextResponse } from "next/server";
import { getPublishedResources } from "@/server/queries/publicContent";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const resources = await getPublishedResources();

    if (type) {
      const map: Record<string, unknown> = {
        blogs: resources.blogs,
        "full-blogs": resources.fullBlogArticles,
        episodes: resources.episodes,
        "case-studies": resources.caseStudies,
        webinars: resources.webinars,
        events: resources.events,
        news: resources.news,
      };
      if (!(type in map)) {
        return NextResponse.json(
          { error: "Unsupported resource type." },
          { status: 400 }
        );
      }
      return NextResponse.json({ items: map[type] });
    }

    return NextResponse.json(resources);
  } catch {
    return NextResponse.json(
      { error: "Unable to load resources." },
      { status: 500 }
    );
  }
}
