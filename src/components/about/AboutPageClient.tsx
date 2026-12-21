"use client";

import { useCallback } from "react";
import AboutHeroSection from "@/components/about/AboutHeroSection";
import JourneySection from "@/components/about/JourneySection";
import FounderProfileSection from "@/components/about/FounderProfileSection";
import CompanyStarsSection from "@/components/about/CompanyStarsSection";
import AboutClientsSection from "@/components/about/AboutClientsSection";
import AboutPhilosophySection from "@/components/about/AboutPhilosophySection";
import AboutMobile from "@/components/mobile/AboutMobile";
import { useSolutionHashNavigation } from "@/lib/scrollNavigation";
import type { AboutPageData } from "@/types/about";
import type { WebsitePageContent } from "@/types/admin";

const ABOUT_HASH_IDS = [
  "about-hero",
  "journey",
  "founder",
  "stars",
  "clients",
  "philosophy",
] as const;

export default function AboutPageClient({
  data,
  pageContent,
}: {
  data: AboutPageData | null;
  pageContent?: WebsitePageContent | null;
}) {
  const handleSectionSelect = useCallback(() => {}, []);
  useSolutionHashNavigation(ABOUT_HASH_IDS, handleSectionSelect);

  const heroData = data?.hero
    ? {
        eyebrow: pageContent?.heroEyebrow || data.hero.eyebrow,
        title: pageContent?.heroTitle || data.hero.title,
        subtitle: pageContent?.heroSubtitle || data.hero.subtitle,
      }
    : data?.hero;

  return (
    <>
      <AboutMobile data={data} pageContent={pageContent} />
      <div className="hidden lg:block relative text-slate-900 overflow-x-clip">
        <AboutHeroSection data={heroData} />
        <JourneySection data={data?.journey} />
        <FounderProfileSection data={data?.founder} />
        <CompanyStarsSection data={data?.team} />
        <AboutClientsSection data={data?.clients} />
        <AboutPhilosophySection data={data?.philosophy} />
      </div>
    </>
  );
}
