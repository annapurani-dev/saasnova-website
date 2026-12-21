import {
  getPublishedGlobalByKey,
  getPublishedPageBySlug,
} from "@/server/queries/publicContent";
import FractionalOperatorsClient, {
  type ServiceItem,
} from "@/components/solutions/FractionalOperatorsClient";
import type { ClosingCtaBlock } from "@/lib/livePageDefaults";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/solutions/fractional-operators");
}

export default async function FractionalOperatorsPage() {
  const [solutionsData, pageContent] = await Promise.all([
    getPublishedGlobalByKey<{
      fractionalOperators?: {
        suiteHeadline?: string;
        suiteSubtitle?: string;
        closingCta?: ClosingCtaBlock;
        services: Record<"pdmaas" | "pmmaas" | "palaas", ServiceItem>;
      };
    }>("solutions_data"),
    getPublishedPageBySlug("/solutions/fractional-operators"),
  ]);

  const fo = solutionsData?.fractionalOperators;
  const services =
    fo?.services ??
    ({} as Record<"pdmaas" | "pmmaas" | "palaas", ServiceItem>);

  return (
    <FractionalOperatorsClient
      services={services}
      pageContent={pageContent}
      suiteHeadline={fo?.suiteHeadline}
      suiteSubtitle={fo?.suiteSubtitle}
      closingCta={fo?.closingCta}
    />
  );
}
