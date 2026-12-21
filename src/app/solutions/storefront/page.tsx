import {
  getPublishedGlobalByKey,
  getPublishedPageBySlug,
} from "@/server/queries/publicContent";
import StorefrontClient from "@/components/solutions/StorefrontClient";
import type { BrandStory } from "@/components/ExecutiveTestimonials";
import type {
  ClosingCtaBlock,
  StorefrontPhaseItem,
} from "@/lib/livePageDefaults";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/solutions/storefront");
}

export default async function StorefrontPage() {
  const [solutionsData, pageContent] = await Promise.all([
    getPublishedGlobalByKey<{
      storefront?: {
        ecosystemHeading?: string;
        ecosystemSubtitle?: string;
        row1Logos: { name: string; src: string }[];
        row2Logos: { name: string; src: string }[];
        journeyHeadline?: string;
        journeySubtitle?: string;
        journeyPhases?: StorefrontPhaseItem[];
        testimonialsHeading?: string;
        testimonialsSubheading?: string;
        stories: BrandStory[];
        closingCta?: ClosingCtaBlock;
      };
    }>("solutions_data"),
    getPublishedPageBySlug("/solutions/storefront"),
  ]);

  const storefront = solutionsData?.storefront;

  return (
    <StorefrontClient
      pageContent={pageContent}
      ecosystemHeading={storefront?.ecosystemHeading}
      ecosystemSubtitle={storefront?.ecosystemSubtitle}
      row1Logos={storefront?.row1Logos ?? []}
      row2Logos={storefront?.row2Logos ?? []}
      journeyHeadline={storefront?.journeyHeadline}
      journeySubtitle={storefront?.journeySubtitle}
      journeyPhases={storefront?.journeyPhases}
      testimonialsHeading={storefront?.testimonialsHeading}
      testimonialsSubheading={storefront?.testimonialsSubheading}
      stories={storefront?.stories ?? []}
      closingCta={storefront?.closingCta}
    />
  );
}
