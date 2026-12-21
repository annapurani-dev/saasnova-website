import type { Metadata } from "next";
import { getPublishedPageBySlug } from "@/server/queries/publicContent";

export async function buildPageMetadata(slug: string): Promise<Metadata> {
  const page = await getPublishedPageBySlug(slug);
  if (!page) return {};

  const title =
    page.metaTitle?.trim() ||
    (slug === "/" || !page.title?.trim() ? undefined : `${page.title.trim()} | SaaSNova`);
  const description = page.metaDescription?.trim() || undefined;

  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    openGraph: {
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...(page.heroImageUrl ? { images: [page.heroImageUrl] } : {}),
    },
  };
}
