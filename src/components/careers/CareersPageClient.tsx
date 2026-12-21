"use client";

import { useCallback } from "react";
import CareersHeroSection from "@/components/careers/CareersHeroSection";
import OpenRolesSection from "@/components/careers/OpenRolesSection";
import CareersMobile from "@/components/mobile/CareersMobile";
import { useSolutionHashNavigation } from "@/lib/scrollNavigation";
import type { CareerRole } from "@/components/careers/careersData";
import type { WebsitePageContent } from "@/types/admin";

const CAREERS_HASH_IDS = [
  "careers-hero",
  "culture",
  "open-roles",
  "open-application",
] as const;

interface CareersPageClientProps {
  roles: CareerRole[];
  pageContent?: WebsitePageContent | null;
}

export default function CareersPageClient({ roles, pageContent }: CareersPageClientProps) {
  const handleSectionSelect = useCallback(() => {}, []);
  useSolutionHashNavigation(CAREERS_HASH_IDS, handleSectionSelect);

  return (
    <>
      <CareersMobile roles={roles} pageContent={pageContent} />
      <div className="hidden lg:block relative text-slate-900 overflow-x-clip">
        <CareersHeroSection pageContent={pageContent} />
        <OpenRolesSection roles={roles} pageContent={pageContent} />
      </div>
    </>
  );
}
