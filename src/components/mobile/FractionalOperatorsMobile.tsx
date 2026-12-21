"use client";

import { ArrowRight, Briefcase, Calendar } from "lucide-react";
import type { ServiceItem } from "@/components/solutions/FractionalOperatorsClient";
import type { WebsitePageContent } from "@/types/admin";
import { DEFAULT_FRACTIONAL_CTA, type ClosingCtaBlock } from "@/lib/livePageDefaults";
import { MobileClosingCta, MobileGlassHero } from "@/components/mobile/shared/MobileUi";
import SolutionSuiteMobile from "@/components/mobile/shared/SolutionSuiteMobile";

const CALENDLY =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws?month=2026-03";

const FRACTIONAL_OPERATOR_VISUALS = [
  { src: "/images/solutions/fo-1.jpg", alt: "Embedded Fractional Operator Seat" },
  { src: "/images/solutions/fo-2.jpg", alt: "Rep-to-Rep Co-Sell Bridge" },
  { src: "/images/solutions/fo-3.jpg", alt: "Pipeline Growth & Deal Conversion" },
] as const;

const ROLE_TABS = ["pdmaas", "pmmaas", "palaas"] as const;
type RoleTab = (typeof ROLE_TABS)[number];

export default function FractionalOperatorsMobile({
  services,
  pageContent,
  suiteHeadline,
  suiteSubtitle,
  closingCta,
  activeTab,
  onSelect,
  onClear,
}: {
  services: Record<RoleTab, ServiceItem>;
  pageContent?: WebsitePageContent | null;
  suiteHeadline: string;
  suiteSubtitle: string;
  closingCta?: ClosingCtaBlock;
  activeTab: RoleTab | null;
  onSelect: (tab: RoleTab) => void;
  onClear: () => void;
}) {
  const resolvedClosing = { ...DEFAULT_FRACTIONAL_CTA, ...closingCta };

  return (
    <div className="lg:hidden">
      <MobileGlassHero
        id="m-services-hero"
        eyebrow={pageContent?.heroEyebrow || "SaaSNova Embedded Services"}
        eyebrowIcon={
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
            <Briefcase className="w-3.5 h-3.5 text-[#008BF8]" />
          </>
        }
        title={
          !pageContent?.heroTitle ||
          pageContent.heroTitle === "World-Class Alliance Leaders. Embedded in Your Slack." ? (
            <>
              World-Class Alliance Leaders. <span className="text-gradient">Embedded in Your Slack.</span>
            </>
          ) : (
            pageContent.heroTitle
          )
        }
        subtitle={
          pageContent?.heroSubtitle ||
          "Stop letting cloud pipeline stall due to internal bandwidth gaps. Embed dedicated Partner Development Managers, Partner Marketing Managers, and Alliance Leaders directly into your weekly GTM cadence."
        }
      />

      <SolutionSuiteMobile
        id="m-operator-selection"
        accent="blue"
        tabs={ROLE_TABS}
        items={services}
        activeTab={activeTab}
        onSelect={onSelect}
        onClear={onClear}
        suiteHeadline={suiteHeadline}
        suiteSubtitle={suiteSubtitle}
        exploreLabel="Explore the Service"
        row1Default="Ideal Fit & Stage"
        row2Default="What We Execute"
        defaultVisuals={FRACTIONAL_OPERATOR_VISUALS}
        briefingFallbackLink={CALENDLY}
      />

      <MobileClosingCta
        id="m-services-cta"
        headline={resolvedClosing.headline}
        subtitle={resolvedClosing.subtitle}
        primary={{
          href:
            closingCta?.primaryCtaLink ||
            (pageContent?.heroCtaLink && pageContent.heroCtaLink !== "/contact"
              ? pageContent.heroCtaLink
              : resolvedClosing.primaryCtaLink),
          text: closingCta?.primaryCtaText || pageContent?.heroCtaText || resolvedClosing.primaryCtaText,
          leadingIcon: <Calendar className="h-4 w-4 shrink-0" />,
          trailingIcon: <ArrowRight className="h-4 w-4 shrink-0" />,
          newTab: true,
        }}
        secondary={{
          href: closingCta?.secondaryCtaLink || pageContent?.heroSecondaryCtaLink || resolvedClosing.secondaryCtaLink,
          text: closingCta?.secondaryCtaText || pageContent?.heroSecondaryCtaText || resolvedClosing.secondaryCtaText,
          trailingIcon: <ArrowRight className="h-4 w-4 shrink-0" />,
        }}
        email={resolvedClosing.email}
        phone={resolvedClosing.phone}
      />
    </div>
  );
}
