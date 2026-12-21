import {
  getPublishedCareerRoles,
  getPublishedPageBySlug,
} from "@/server/queries/publicContent";
import CareersPageClient from "@/components/careers/CareersPageClient";
import type { CareerRole } from "@/components/careers/careersData";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/pageMetadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/careers");
}

export default async function CareersPage() {
  const [dbRoles, pageContent] = await Promise.all([
    getPublishedCareerRoles(),
    getPublishedPageBySlug("/careers"),
  ]);

  const roles: CareerRole[] = dbRoles.map((r) => ({
    id: r.slug,
    code: r.code,
    shortRegion: r.shortRegion,
    title: r.title,
    fullTitle: r.fullTitle,
    applyOption: r.applyOption,
    cardLocation: r.cardLocation,
    detailLocation: r.detailLocation,
    workMode: r.workMode,
    ecosystems: r.ecosystems as CareerRole["ecosystems"],
    cardSummary: r.cardSummary,
    aboutRole: r.aboutRole,
    ownership: r.ownership as unknown as CareerRole["ownership"],
    whoYouAreIntro: r.whoYouAreIntro ?? undefined,
    whoYouAre: r.whoYouAre as unknown as string[],
    whoYouAreOutro: r.whoYouAreOutro ?? undefined,
    workEnvironment: (r.workEnvironment as unknown as string[]) ?? undefined,
    whatYouWillGain: r.whatYouWillGain as unknown as CareerRole["whatYouWillGain"],
    howToApply: r.howToApply,
    accent: r.accent as CareerRole["accent"],
  }));

  return <CareersPageClient roles={roles} pageContent={pageContent} />;
}
