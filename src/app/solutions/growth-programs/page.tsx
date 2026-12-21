import {
  getPublishedGlobalByKey,
  getPublishedPageBySlug,
} from "@/server/queries/publicContent";
import GrowthProgramsClient, {
  type ProgramItem,
} from "@/components/solutions/GrowthProgramsClient";
import type { ClosingCtaBlock } from "@/lib/livePageDefaults";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/solutions/growth-programs");
}

export default async function GrowthProgramsPage() {
  const [solutionsData, pageContent] = await Promise.all([
    getPublishedGlobalByKey<{
      growthPrograms?: {
        suiteHeadline?: string;
        suiteSubtitle?: string;
        closingCta?: ClosingCtaBlock;
        programs: Record<"ignite" | "supernova" | "novax", ProgramItem>;
      };
    }>("solutions_data"),
    getPublishedPageBySlug("/solutions/growth-programs"),
  ]);

  const gp = solutionsData?.growthPrograms;
  const programs =
    gp?.programs ??
    ({} as Record<"ignite" | "supernova" | "novax", ProgramItem>);

  return (
    <GrowthProgramsClient
      programs={programs}
      pageContent={pageContent}
      suiteHeadline={gp?.suiteHeadline}
      suiteSubtitle={gp?.suiteSubtitle}
      closingCta={gp?.closingCta}
    />
  );
}
