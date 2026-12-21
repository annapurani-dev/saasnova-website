import {
  getPublishedGlobalByKey,
  getPublishedPageBySlug,
} from "@/server/queries/publicContent";
import PartnersPageClient from "@/components/partners/PartnersPageClient";
import type { PartnerDossier } from "@/components/partners/partnersData";
import type { DEFAULT_PARTNERS_PAGE_COPY } from "@/lib/livePageDefaults";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/partners");
}

export default async function PartnersPage() {
  const [registry, pageContent] = await Promise.all([
    getPublishedGlobalByKey<{
      dossiers?: PartnerDossier[];
      pageCopy?: Partial<typeof DEFAULT_PARTNERS_PAGE_COPY>;
    }>("partners_registry"),
    getPublishedPageBySlug("/partners"),
  ]);

  return (
    <PartnersPageClient
      pageContent={pageContent}
      dossiers={registry?.dossiers ?? []}
      pageCopy={registry?.pageCopy}
    />
  );
}
