import { getPublishedPageBySlug } from "@/server/queries/publicContent";
import ContactPageClient from "@/components/contact/ContactPageClient";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/contact");
}

export default async function ContactPage() {
  const pageContent = await getPublishedPageBySlug("/contact");
  return <ContactPageClient pageContent={pageContent} />;
}
