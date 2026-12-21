import {
  getPublishedGlobalByKey,
  getPublishedPageBySlug,
  getPublishedResources,
} from "@/server/queries/publicContent";
import ResourcesHubClient from "@/components/resources/ResourcesHubClient";
import type { FinalCTAData } from "@/components/FinalCTA";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/resources");
}

export default async function ResourcesPage() {
  const [pageContent, resources, finalCta] = await Promise.all([
    getPublishedPageBySlug("/resources"),
    getPublishedResources(),
    getPublishedGlobalByKey<FinalCTAData>("final_cta"),
  ]);

  return (
    <ResourcesHubClient
      pageContent={pageContent}
      finalCta={finalCta}
      articles={resources.fullBlogArticles}
      episodes={resources.episodes}
      caseStudies={resources.caseStudies}
      events={resources.events}
      news={resources.news}
    />
  );
}
