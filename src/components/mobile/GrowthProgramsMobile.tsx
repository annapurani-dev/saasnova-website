"use client";

import { ArrowRight, Calendar, Rocket } from "lucide-react";
import type { ProgramItem } from "@/components/solutions/GrowthProgramsClient";
import type { WebsitePageContent } from "@/types/admin";
import { DEFAULT_GROWTH_CTA, type ClosingCtaBlock } from "@/lib/livePageDefaults";
import { MobileClosingCta, MobileGlassHero } from "@/components/mobile/shared/MobileUi";
import SolutionSuiteMobile from "@/components/mobile/shared/SolutionSuiteMobile";

const CALENDLY =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws?month=2026-03";

const GROWTH_PROGRAM_VISUALS = [
  { src: "/images/solutions/gp-1.jpg", alt: "Ideal Stage Fit Target" },
  { src: "/images/how-we-execute/stage-3.jpg", alt: "SaaSNova Execution Engine" },
  { src: "/images/solutions/gp-3.jpg", alt: "Marketplace Velocity & CPPOs" },
] as const;

const PROGRAM_TABS = ["ignite", "supernova", "novax"] as const;
type ProgramTab = (typeof PROGRAM_TABS)[number];

export default function GrowthProgramsMobile({
  programs,
  pageContent,
  suiteHeadline,
  suiteSubtitle,
  closingCta,
  activeTab,
  onSelect,
  onClear,
}: {
  programs: Record<ProgramTab, ProgramItem>;
  pageContent?: WebsitePageContent | null;
  suiteHeadline: string;
  suiteSubtitle: string;
  closingCta?: ClosingCtaBlock;
  activeTab: ProgramTab | null;
  onSelect: (tab: ProgramTab) => void;
  onClear: () => void;
}) {
  const resolvedClosing = { ...DEFAULT_GROWTH_CTA, ...closingCta };

  return (
    <div className="lg:hidden">
      <MobileGlassHero
        id="m-growth-hero"
        eyebrow={pageContent?.heroEyebrow || "SaaSNova Cloud GTM Programs"}
        eyebrowIcon={
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
            <Rocket className="w-3.5 h-3.5 text-[#008BF8]" />
          </>
        }
        title={
          !pageContent?.heroTitle ||
          pageContent.heroTitle === "Structured Programs. Predictable Pipeline." ? (
            <>
              Structured Programs. <span className="text-gradient">Predictable Pipeline.</span>
            </>
          ) : (
            pageContent.heroTitle
          )
        }
        subtitle={
          pageContent?.heroSubtitle ||
          "Fixed-scope, operator-led execution programs designed to activate, validate, and scale co-selling across AWS, Microsoft Azure, and Google Cloud. Scoped directly to your growth stage with named deliverables and verified revenue attribution."
        }
      />

      <SolutionSuiteMobile
        id="m-program-selection"
        accent="pink"
        tabs={PROGRAM_TABS}
        items={programs}
        activeTab={activeTab}
        onSelect={onSelect}
        onClear={onClear}
        suiteHeadline={suiteHeadline}
        suiteSubtitle={suiteSubtitle}
        exploreLabel="Explore the Program"
        row1Default="Ideal Stage & Fit"
        row2Default="Execution Focus"
        defaultVisuals={GROWTH_PROGRAM_VISUALS}
        briefingFallbackLink={CALENDLY}
      />

      <MobileClosingCta
        id="m-growth-cta"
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
