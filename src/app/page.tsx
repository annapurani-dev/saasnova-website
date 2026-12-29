import { HomeHashDeepLink } from "@/components/HashDeepLink";
import HeroSection from "@/components/HeroSection";
import HomeHeroMobile from "@/components/mobile/HomeHeroMobile";
import ClientLogosSection from "@/components/ClientLogosSection";
import ExecutiveTestimonials, {
  type BrandStory,
} from "@/components/ExecutiveTestimonials";
import ExecutionEngineSection, {
  type HomeExecutionEngineData,
} from "@/components/ExecutionEngineSection";
import ExecutionEngineMobile from "@/components/mobile/ExecutionEngineMobile";
import {
  ClientLogosMobile,
  ExecutiveTestimonialsMobile,
  StorefrontSectionMobile,
} from "@/components/mobile/HomeSectionsMobile";
import SolutionsHub, {
  type HomeSolutionsHubData,
} from "@/components/SolutionsHub";
import SolutionsHubMobile from "@/components/mobile/SolutionsHubMobile";
import StorefrontSection, {
  type HomeStorefrontData,
} from "@/components/StorefrontSection";
import FinalCTA, { type FinalCTAData } from "@/components/FinalCTA";
import ScrollReveal from "@/components/ScrollReveal";
import {
  getPublishedGlobals,
  getPublishedMediaAssets,
  getPublishedPageBySlug,
} from "@/server/queries/publicContent";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/");
}

export default async function Home() {
  const [pageContent, clientLogos, globals] = await Promise.all([
    getPublishedPageBySlug("/"),
    getPublishedMediaAssets("client_logos"),
    getPublishedGlobals(),
  ]);

  const trustSection = pageContent?.sections.find((s) => s.id === "trust");
  const howWeExecuteSection = pageContent?.sections.find(
    (s) => s.id === "how-we-execute"
  );
  const storefrontLaunchSection = pageContent?.sections.find(
    (s) => s.id === "storefront-launch"
  );

  const trustMeta = trustSection?.meta as
    | {
        heroCloudLogos?: { id?: string; name?: string; src: string }[];
        logos?: { id?: string; name?: string; src: string }[];
      }
    | undefined;

  const resolvedHeroCloudLogos =
    Array.isArray(trustMeta?.heroCloudLogos) && trustMeta.heroCloudLogos.length > 0
      ? trustMeta.heroCloudLogos
      : undefined;

  const marqueeLogos = clientLogos.filter((l) => l.tags.includes("Marquee"));
  const resolvedClientLogos =
    Array.isArray(trustMeta?.logos) && trustMeta.logos.length > 0
      ? trustMeta.logos.map((l) => ({ name: l.name || "Client Logo", src: l.src }))
      : (marqueeLogos.length > 0 ? marqueeLogos : clientLogos).map((l) => ({
          name: l.alt || l.name,
          src: l.src,
        }));

  const baseExecutionEngineData = globals.home_execution_engine as
    | HomeExecutionEngineData
    | undefined;
  const executionEngineData =
    baseExecutionEngineData && howWeExecuteSection?.imageUrl
      ? { ...baseExecutionEngineData, authorAvatar: howWeExecuteSection.imageUrl }
      : baseExecutionEngineData;

  const solutionsHubData = globals.home_solutions_hub as
    | HomeSolutionsHubData
    | undefined;

  const testimonialsData = globals.home_testimonials as BrandStory[] | undefined;

  const baseStorefrontData = globals.home_storefront as HomeStorefrontData | undefined;
  const storefrontData =
    baseStorefrontData && storefrontLaunchSection?.imageUrl
      ? { ...baseStorefrontData, quoteLogo: storefrontLaunchSection.imageUrl }
      : baseStorefrontData;

  const finalCtaData = globals.final_cta as FinalCTAData | undefined;

  return (
    <div className="relative overflow-x-clip">
      <HomeHashDeepLink />
      {/* SECTION 01: HERO */}
      <HomeHeroMobile pageContent={pageContent} cloudLogos={resolvedHeroCloudLogos} />
      <HeroSection pageContent={pageContent} cloudLogos={resolvedHeroCloudLogos} />

      {/* SECTION 02: CLIENT LOGOS & AUTHORITY PROOF */}
      <section
        className="relative px-3 py-5 sm:px-6 sm:py-6 lg:px-8 border-t border-slate-200/60 scroll-mt-28 lg:scroll-mt-32"
        id="trust"
      >
        <ScrollReveal once={false} variant="up" className="mx-auto max-w-7xl w-full">
          <ClientLogosMobile logos={resolvedClientLogos} headline={trustSection?.headline} />
          <div className="hidden lg:block">
            <ClientLogosSection
              logos={resolvedClientLogos}
              headline={trustSection?.headline}
            />
          </div>
        </ScrollReveal>
      </section>

      {/* SECTION 03: HOW WE EXECUTE */}
      <section
        className="relative px-3 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16 border-t border-slate-200/60 scroll-mt-28 lg:scroll-mt-32"
        id="how-we-execute"
      >
        <div className="mx-auto max-w-7xl w-full">
          <ExecutionEngineMobile data={executionEngineData} />
          <ExecutionEngineSection data={executionEngineData} />
        </div>
      </section>

      {/* SECTION 04: SOLUTIONS & PROGRAMS */}
      <section
        className="relative px-3 py-12 sm:px-6 sm:py-16 lg:px-8 border-t border-slate-200/60 scroll-mt-28 lg:scroll-mt-32"
        id="solutions"
      >
        <ScrollReveal once={false} variant="up" className="mx-auto max-w-7xl w-full relative z-10">
          <SolutionsHubMobile data={solutionsHubData} />
          <div className="hidden lg:block">
            <SolutionsHub data={solutionsHubData} />
          </div>
        </ScrollReveal>
      </section>

      {/* SECTION 05: EXECUTIVE TESTIMONIALS */}
      <section
        className="relative px-3 py-12 sm:px-6 sm:py-16 lg:px-8 border-t border-slate-200/60 scroll-mt-28 lg:scroll-mt-32"
        id="testimonials"
      >
        <ScrollReveal once={false} variant="up" className="mx-auto max-w-7xl w-full">
          <ExecutiveTestimonialsMobile stories={testimonialsData} />
          <div className="hidden lg:block">
            <ExecutiveTestimonials stories={testimonialsData} />
          </div>
        </ScrollReveal>
      </section>

      {/* SECTION 06: STOREFRONT */}
      <section
        className="relative px-3 py-8 sm:px-6 sm:py-12 lg:px-8 border-t border-slate-200/60 scroll-mt-28 lg:scroll-mt-32"
        id="storefront"
      >
        <ScrollReveal once={false} variant="up" className="mx-auto max-w-7xl w-full">
          <StorefrontSectionMobile data={storefrontData} />
          <div className="hidden lg:block">
            <StorefrontSection data={storefrontData} />
          </div>
        </ScrollReveal>
      </section>

      {/* SECTION 07: FINAL CTA */}
      <section
        className="relative w-full scroll-mt-28 lg:scroll-mt-32"
        id="contact"
      >
        <FinalCTA data={finalCtaData} />
      </section>
    </div>
  );
}
