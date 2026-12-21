"use client";

import { ArrowRight, Calendar, Settings } from "lucide-react";
import type { SystemItem } from "@/components/solutions/SystemsOpsClient";
import type { WebsitePageContent } from "@/types/admin";
import { DEFAULT_SYSTEMS_CTA, type ClosingCtaBlock } from "@/lib/livePageDefaults";
import { MobileClosingCta, MobileGlassHero } from "@/components/mobile/shared/MobileUi";
import SolutionSuiteMobile from "@/components/mobile/shared/SolutionSuiteMobile";

const CALENDLY =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws?month=2026-03";

const SYSTEMS_OPS_VISUALS = [
  { src: "/images/solutions/so-1.jpg", alt: "Cloud Systems & Infrastructure Architecture" },
  { src: "/images/solutions/so-2.jpg", alt: "IAM Security & SSO Configuration" },
  { src: "/images/solutions/so-3.jpg", alt: "Partner Central & Telemetry Analytics" },
] as const;

const SYSTEM_TABS = ["prmaas", "pcmaas"] as const;
type SystemTab = (typeof SYSTEM_TABS)[number];

export default function SystemsOpsMobile({
  systems,
  pageContent,
  suiteHeadline,
  suiteSubtitle,
  closingCta,
  activeTab,
  onSelect,
  onClear,
}: {
  systems: Record<SystemTab, SystemItem>;
  pageContent?: WebsitePageContent | null;
  suiteHeadline: string;
  suiteSubtitle: string;
  closingCta?: ClosingCtaBlock;
  activeTab: SystemTab | null;
  onSelect: (tab: SystemTab) => void;
  onClear: () => void;
}) {
  const resolvedClosing = { ...DEFAULT_SYSTEMS_CTA, ...closingCta };

  return (
    <div className="lg:hidden">
      <MobileGlassHero
        id="m-systems-hero"
        eyebrow={pageContent?.heroEyebrow || "SaaSNova GTM Systems & Operations"}
        eyebrowIcon={
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
            <Settings className="w-3.5 h-3.5 text-[#008BF8]" />
          </>
        }
        title={
          !pageContent?.heroTitle ||
          pageContent.heroTitle === "Automated Cloud Systems. Zero Operational Drag." ? (
            <>
              Automated Cloud Systems. <span className="text-gradient">Zero Operational Drag.</span>
            </>
          ) : (
            pageContent.heroTitle
          )
        }
        subtitle={
          pageContent?.heroSubtitle ||
          "Technical implementations and migration readiness ensuring your AWS infrastructure and partner portals are measurable, compliant, and co-sell ready—100% free engagements for eligible partners."
        }
      />

      <SolutionSuiteMobile
        id="m-systems-selection"
        accent="emerald"
        tabs={SYSTEM_TABS}
        items={systems}
        activeTab={activeTab}
        onSelect={onSelect}
        onClear={onClear}
        suiteHeadline={suiteHeadline}
        suiteSubtitle={suiteSubtitle}
        exploreLabel="Explore the Infrastructure"
        row1Default="Ideal Fit & Stage"
        row2Default="What We Configure & Scale"
        defaultVisuals={SYSTEMS_OPS_VISUALS}
        briefingFallbackLink={CALENDLY}
      />

      <MobileClosingCta
        id="m-systems-cta"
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
