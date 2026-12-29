"use client";

import { useCallback, useMemo, useState } from "react";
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

  const [requestedRoleId, setRequestedRoleId] = useState<string | null>(null);
  const roleHashes = useMemo(() => roles.map((r) => `role-${r.id.toLowerCase()}`), [roles]);
  const selectRoleFromHash = useCallback(
    (hash: string) => {
      const role = roles.find((r) => `role-${r.id.toLowerCase()}` === hash);
      if (role) setRequestedRoleId(role.id);
    },
    [roles]
  );
  useSolutionHashNavigation(roleHashes, selectRoleFromHash, "open-roles");

  return (
    <>
      <CareersMobile key={requestedRoleId || "all"} initialRoleId={requestedRoleId} roles={roles} pageContent={pageContent} />
      <div className="hidden lg:block relative text-slate-900 overflow-x-clip">
        <CareersHeroSection pageContent={pageContent} />
        <OpenRolesSection key={requestedRoleId || "all"} initialRoleId={requestedRoleId} roles={roles} pageContent={pageContent} />
      </div>
    </>
  );
}
