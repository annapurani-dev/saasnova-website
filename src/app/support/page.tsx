import { getPublishedPageBySlug } from "@/server/queries/publicContent";
import SupportPageClient from "@/components/support/SupportPageClient";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/support");
}

export default async function SupportPage() {
  const pageContent = await getPublishedPageBySlug("/support");
  return <SupportPageClient pageContent={pageContent} />;
}
