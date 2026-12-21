import {
  getPublishedGlobalByKey,
  getPublishedPageBySlug,
} from "@/server/queries/publicContent";
import AboutPageClient from "@/components/about/AboutPageClient";
import type { AboutPageData } from "@/types/about";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/about");
}

export default async function AboutPage() {
  const [data, pageContent] = await Promise.all([
    getPublishedGlobalByKey<AboutPageData>("about_page_data"),
    getPublishedPageBySlug("/about"),
  ]);
  return <AboutPageClient data={data} pageContent={pageContent} />;
}
