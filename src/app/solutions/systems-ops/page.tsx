import {
  getPublishedGlobalByKey,
  getPublishedPageBySlug,
} from "@/server/queries/publicContent";
import SystemsOpsClient, {
  type SystemItem,
} from "@/components/solutions/SystemsOpsClient";
import type { ClosingCtaBlock } from "@/lib/livePageDefaults";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/solutions/systems-ops");
}

export default async function SystemsOpsPage() {
  const [solutionsData, pageContent] = await Promise.all([
    getPublishedGlobalByKey<{
      systemsOps?: {
        suiteHeadline?: string;
        suiteSubtitle?: string;
        closingCta?: ClosingCtaBlock;
        systems: Record<"prmaas" | "pcmaas", SystemItem>;
      };
    }>("solutions_data"),
    getPublishedPageBySlug("/solutions/systems-ops"),
  ]);

  const so = solutionsData?.systemsOps;
  const systems =
    so?.systems ??
    ({} as Record<"prmaas" | "pcmaas", SystemItem>);

  return (
    <SystemsOpsClient
      systems={systems}
      pageContent={pageContent}
      suiteHeadline={so?.suiteHeadline}
      suiteSubtitle={so?.suiteSubtitle}
      closingCta={so?.closingCta}
    />
  );
}
