"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type {
  AdminCareerRoleItem,
  GlobalFooterConfig,
  GlobalHeaderConfig,
  MediaAssetItem,
  MediaCategory,
  PageSectionItem,
  SectionCardItem,
  WebsitePageContent,
} from "@/types/admin";
import { SITE_MEDIA_FALLBACK_ASSETS } from "@/lib/adminData";
import {
  DEFAULT_FRACTIONAL_CTA,
  DEFAULT_FRACTIONAL_SUITE_HEADER,
  DEFAULT_GROWTH_CTA,
  DEFAULT_GROWTH_SUITE_HEADER,
  DEFAULT_STOREFRONT_JOURNEY_PHASES,
  DEFAULT_SYSTEMS_CTA,
  DEFAULT_SYSTEMS_SUITE_HEADER,
} from "@/lib/livePageDefaults";
import { AdminHeaderFooterCombinedView } from "@/components/admin/AdminGlobalComponentsView";
import AdminNavMenuEditor from "@/components/admin/AdminNavMenuEditor";
import AdminResourcesStageView from "@/components/admin/AdminResourcesStageView";
import AdminCareersPageEditor from "@/components/admin/AdminCareersPageEditor";
import type { BrandStory } from "@/components/ExecutiveTestimonials";
import type { HomeExecutionEngineData } from "@/components/ExecutionEngineSection";
import type { HomeSolutionsHubData } from "@/components/SolutionsHub";
import type { HomeStorefrontData } from "@/components/StorefrontSection";
import type { FinalCTAData } from "@/components/FinalCTA";
import type { AboutPageData } from "@/types/about";
import {
  HomeExecutionEngineEditor,
  HomeSolutionsHubEditor,
  HomeTestimonialsEditor,
  HomeStorefrontEditor,
  HomeFinalCtaEditor,
} from "@/components/admin/AdminHomeLiveEditors";
import {
  AboutPageLiveEditor,
  ContactSupportLiveEditor,
  StorefrontPageLiveEditor,
  PartnersPageLiveEditor,
  SolutionsCatalogLiveEditor,
  type SolutionsGlobalData,
  type PartnersRegistryData,
} from "@/components/admin/AdminPageLiveEditors";

interface EditableSectionEntry {
  section: PageSectionItem;
  originalIndex: number;
}

interface LogoSlotItem {
  id: string;
  name: string;
  src: string;
  alt?: string;
}

type MediaPickerTarget =
  | { type: "hero-single" }
  | {
      type: "hero-logo";
      sectionIndex: number;
      metaKey: "heroCloudLogos" | "partnerLogos";
      logoIndex: number | null; // null = append new logo
      currentLogos: LogoSlotItem[];
      title: string;
    }
  | { type: "section-single"; sectionIndex: number; sectionName: string }
  | {
      type: "section-logo";
      sectionIndex: number;
      sectionName: string;
      logoIndex: number | null; // null = append new logo
      currentLogos: LogoSlotItem[];
    }
  | {
      type: "testimonial-logo";
      storyIndex: number;
      companyName: string;
    }
  | { type: "execution-avatar" }
  | { type: "execution-stage"; stageIndex: number }
  | { type: "storefront-logo" }
  | { type: "header-logo" }
  | { type: "footer-logo" }
  | { type: "footer-cloud-logo"; index: number }
  | { type: "about-founder" }
  | { type: "about-team-member"; memberIndex: number; memberName: string }
  | { type: "about-client-logo"; clientIndex: number | null }
  | { type: "about-philosophy-avatar" }
  | { type: "storefront-row1-logo"; index: number | null }
  | { type: "storefront-row2-logo"; index: number | null }
  | { type: "storefront-story-logo"; storyIndex: number; companyName: string }
  | { type: "storefront-phase-visual"; phaseIndex: number; phaseTitle: string }
  | { type: "partner-dossier-logo"; dossierId: string; partnerName: string }
  | { type: "careers-bottom-avatar"; sectionIndex: number }
  | null;

interface LiveSpaceMediaInfo {
  hasLiveImages: boolean;
  hasSingleImage: boolean;
  hasLogoCollection: boolean;
  slotTitle: string;
  currentSrc: string;
  defaultSrc?: string;
  label: string;
  logosTitle: string;
  logos: LogoSlotItem[];
  isLogosCustomized: boolean;
  logoMetaKey?: "heroCloudLogos" | "partnerLogos" | "logos";
  logoHostSectionIndex?: number;
}

const HERO_CTA_PAGE_IDS = new Set([
  "page-home",
  "page-storefront",
  "page-growth",
  "page-fractional",
  "page-systems",
]);

const FALLBACK_HERO_CUTOUT_ASSET: MediaAssetItem = {
  id: "media-jen-cutout-fallback",
  name: "Jen Dawson Hero Portrait Cutout",
  category: "headshots",
  src: "/jen-cutout.png",
  alt: "Jen Dawson - Principal Go-To-Market Lead at SaaSNova",
  fileSize: "312.0 KB",
  dimensions: "800x800",
  tags: ["Hero", "Founder", "Portrait"],
  uploadedAt: "2026-11-15",
  inUseLocations: ["Homepage Hero"],
};

const DEFAULT_HERO_CLOUD_LOGOS: LogoSlotItem[] = [
  { id: "cloud-aws", name: "AWS Marketplace", src: "/media/logos/cloud/aws.svg" },
  { id: "cloud-azure", name: "Microsoft Azure", src: "/media/logos/cloud/microsoft-azure.svg" },
  { id: "cloud-gcp", name: "Google Cloud", src: "/media/logos/cloud/google-cloud.svg" },
];

function toLogoSlotItems(assets: MediaAssetItem[]): LogoSlotItem[] {
  return assets.map((a) => ({
    id: a.id,
    name: a.name,
    src: a.src,
    alt: a.alt,
  }));
}

function getLiveSpaceMedia(
  page: WebsitePageContent,
  mediaAssets: MediaAssetItem[],
  section?: PageSectionItem,
  sectionIndex?: number
): LiveSpaceMediaInfo {
  const matchedFromVault = (keywords: string[], categories?: MediaCategory[]) =>
    mediaAssets.filter((asset) => {
      if (categories?.includes(asset.category)) return true;
      return asset.inUseLocations.some((loc) =>
        keywords.some((kw) => loc.toLowerCase().includes(kw))
      );
    });

  if (!section) {
    const hostIdx = page.sections.findIndex((s) => s.id !== "hero");
    const hostSection = hostIdx >= 0 ? page.sections[hostIdx] : undefined;
    const hostMeta = (hostSection?.meta || {}) as Record<string, unknown>;

    if (page.id === "page-home") {
      const resolvedSrc =
        page.heroImageUrl && page.heroImageUrl !== "/hero-graphic.png"
          ? page.heroImageUrl
          : "/jen-cutout.png";

      const customCloudLogos = Array.isArray(hostMeta.heroCloudLogos)
        ? (hostMeta.heroCloudLogos as LogoSlotItem[])
        : null;
      const defaultCloudVault = matchedFromVault([], ["cloud_partners"]);
      const defaultCloudLogos =
        defaultCloudVault.length > 0
          ? toLogoSlotItems(defaultCloudVault)
          : DEFAULT_HERO_CLOUD_LOGOS;

      return {
        hasLiveImages: true,
        hasSingleImage: true,
        hasLogoCollection: hostIdx >= 0,
        slotTitle: "Hero Portrait",
        currentSrc: resolvedSrc,
        defaultSrc: "/jen-cutout.png",
        label: "Click placeholder to pick a portrait from Media Vault",
        logosTitle: "Cloud Partner Logos (Below Headline)",
        logos: customCloudLogos ?? defaultCloudLogos,
        isLogosCustomized: customCloudLogos !== null,
        logoMetaKey: "heroCloudLogos",
        logoHostSectionIndex: hostIdx,
      };
    }

    if (page.id === "page-careers") {
      return {
        hasLiveImages: true,
        hasSingleImage: true,
        hasLogoCollection: false,
        slotTitle: "Founder Quote Avatar",
        currentSrc: page.heroImageUrl || "/media/headshots/jen-dawson-avatar-full.jpg",
        defaultSrc: "/media/headshots/jen-dawson-avatar-full.jpg",
        label: "Click placeholder to choose from Media Vault",
        logosTitle: "",
        logos: [],
        isLogosCustomized: false,
      };
    }

    if (page.heroImageUrl) {
      return {
        hasLiveImages: true,
        hasSingleImage: true,
        hasLogoCollection: false,
        slotTitle: "Hero Graphic",
        currentSrc: page.heroImageUrl,
        label: "Click placeholder to choose from Media Vault",
        logosTitle: "",
        logos: [],
        isLogosCustomized: false,
      };
    }

    return {
      hasLiveImages: false,
      hasSingleImage: false,
      hasLogoCollection: false,
      slotTitle: "Hero Image",
      currentSrc: "",
      label: "",
      logosTitle: "",
      logos: [],
      isLogosCustomized: false,
    };
  }

  // Section-level spaces
  const secMeta = (section.meta || {}) as Record<string, unknown>;
  const customSectionLogos = Array.isArray(secMeta.logos)
    ? (secMeta.logos as LogoSlotItem[])
    : null;

  if (page.id === "page-home" && section.id === "trust") {
    const defaultLogos = toLogoSlotItems(
      mediaAssets.filter((a) => a.category === "client_logos")
    );
    return {
      hasLiveImages: true,
      hasSingleImage: false,
      hasLogoCollection: true,
      slotTitle: "Client Logos Marquee",
      currentSrc: "",
      label: "Click any logo to replace it from Media Vault, or add/remove logos",
      logosTitle: "Client Logos Marquee",
      logos: customSectionLogos ?? defaultLogos,
      isLogosCustomized: customSectionLogos !== null,
      logoMetaKey: "logos",
      logoHostSectionIndex: sectionIndex,
    };
  }

  if (page.id === "page-home" && section.id === "how-we-execute") {
    return {
      hasLiveImages: true,
      hasSingleImage: true,
      hasLogoCollection: false,
      slotTitle: "Execution Author Portrait",
      currentSrc: section.imageUrl || "/media/headshots/jen-dawson-avatar-full.jpg",
      defaultSrc: "/media/headshots/jen-dawson-avatar-full.jpg",
      label: "Click placeholder to pick an avatar from Media Vault",
      logosTitle: "",
      logos: [],
      isLogosCustomized: false,
    };
  }

  if (page.id === "page-home" && section.id === "testimonials") {
    return {
      hasLiveImages: true,
      hasSingleImage: false,
      hasLogoCollection: false,
      slotTitle: "Brand Logos & Testimonials",
      currentSrc: "",
      label: "Paired brand logos and executive quotes",
      logosTitle: "",
      logos: [],
      isLogosCustomized: false,
    };
  }

  if (page.id === "page-home" && section.id === "storefront-launch") {
    return {
      hasLiveImages: true,
      hasSingleImage: true,
      hasLogoCollection: false,
      slotTitle: "Storefront Spotlight Logo / Graphic",
      currentSrc: section.imageUrl || "/media/logos/cloud/aws-marketplace.png",
      defaultSrc: "/media/logos/cloud/aws-marketplace.png",
      label: "Click placeholder to pick from Media Vault",
      logosTitle: "",
      logos: [],
      isLogosCustomized: false,
    };
  }

  if (section.imageUrl) {
    return {
      hasLiveImages: true,
      hasSingleImage: true,
      hasLogoCollection: false,
      slotTitle: "Section Image",
      currentSrc: section.imageUrl,
      label: "Click placeholder to pick a replacement from Media Vault",
      logosTitle: "",
      logos: [],
      isLogosCustomized: false,
    };
  }

  return {
    hasLiveImages: false,
    hasSingleImage: false,
    hasLogoCollection: false,
    slotTitle: "Section Image",
    currentSrc: "",
    label: "",
    logosTitle: "",
    logos: [],
    isLogosCustomized: false,
  };
}

interface AdminCmsStudioViewProps {
  pagesContent: WebsitePageContent[];
  selectedPageId: string;
  activePage: WebsitePageContent;
  activeTitle: string;
  activeSlug: string;
  activeLiveLink: string;
  dirtyPageIds: Set<string>;
  isActivePageDirty: boolean;
  isCoreHeroDirty: boolean;
  isSavingCms: boolean;
  savingSectionKey: string | null;
  editableSections: EditableSectionEntry[];
  collapsedSections: Record<string, boolean>;
  headerConfig: GlobalHeaderConfig;
  savedHeaderConfig: GlobalHeaderConfig;
  footerConfig: GlobalFooterConfig;
  savedFooterConfig: GlobalFooterConfig;
  mediaAssets: MediaAssetItem[];
  aboutPageData: AboutPageData | null;
  savedAboutPageData: AboutPageData | null;
  onUpdateAboutPageData: (next: AboutPageData | null) => void;
  solutionsData: SolutionsGlobalData | null;
  savedSolutionsData: SolutionsGlobalData | null;
  onUpdateSolutionsData: (next: SolutionsGlobalData | null) => void;
  partnersRegistry: PartnersRegistryData | null;
  savedPartnersRegistry: PartnersRegistryData | null;
  onUpdatePartnersRegistry: (next: PartnersRegistryData | null) => void;
  homeTestimonials: BrandStory[];
  savedHomeTestimonials: BrandStory[];
  onUpdateHomeTestimonials: (stories: BrandStory[]) => void;
  homeExecutionEngine: HomeExecutionEngineData | null;
  savedHomeExecutionEngine: HomeExecutionEngineData | null;
  onUpdateHomeExecutionEngine: (next: HomeExecutionEngineData | null) => void;
  homeSolutionsHub: HomeSolutionsHubData | null;
  savedHomeSolutionsHub: HomeSolutionsHubData | null;
  onUpdateHomeSolutionsHub: (next: HomeSolutionsHubData | null) => void;
  homeStorefront: HomeStorefrontData | null;
  savedHomeStorefront: HomeStorefrontData | null;
  onUpdateHomeStorefront: (next: HomeStorefrontData | null) => void;
  finalCta: FinalCTAData | null;
  savedFinalCta: FinalCTAData | null;
  onUpdateFinalCta: (next: FinalCTAData | null) => void;
  savedActivePage?: WebsitePageContent;
  careerRoles?: AdminCareerRoleItem[];
  onCreateCareerRole?: (payload: Omit<AdminCareerRoleItem, "id" | "slug">) => Promise<AdminCareerRoleItem | null>;
  onUpdateCareerRole?: (id: string, payload: Partial<AdminCareerRoleItem>) => Promise<boolean>;
  onDeleteCareerRole?: (id: string) => Promise<boolean>;
  onRequestPageChange: (pageId: string) => void;
  onSaveAll: () => void;
  onSaveCoreHero: () => void;
  onSaveSection: (sectionId: string, originalIndex: number) => void;
  onSaveFinalCta: () => void;
  onSaveAboutSlice: (
    slice: "journey" | "founder" | "team" | "clients" | "philosophy"
  ) => void;
  onSaveSolutionsSlice: (
    slice:
      | "storefront-marquee"
      | "storefront-journey"
      | "storefront-stories"
      | "storefront-cta"
      | "growthPrograms"
      | "fractionalOperators"
      | "systemsOps"
  ) => void;
  onSavePartnersSection: () => void;
  onDiscardPageChanges: (pageId: string) => void;
  onUpdateActivePage: (field: keyof WebsitePageContent, value: string) => void;
  onUpdateSection: (
    sectionIndex: number,
    field: keyof PageSectionItem,
    value: unknown
  ) => void;
  onAddBullet: (sectionIndex: number) => void;
  onUpdateBullet: (sectionIndex: number, bulletIndex: number, value: string) => void;
  onDeleteBullet: (sectionIndex: number, bulletIndex: number) => void;
  onAddCard: (sectionIndex: number) => void;
  onUpdateCard: (
    sectionIndex: number,
    cardIndex: number,
    field: keyof SectionCardItem,
    value: string
  ) => void;
  onDeleteCard: (sectionIndex: number, cardIndex: number) => void;
  onToggleCollapseSection: (sectionId: string) => void;
  onToggleCollapseAll: (collapse: boolean) => void;
  onExpandSection: (sectionId: string) => void;
  onUpdateHeader: (
    updater: (prev: GlobalHeaderConfig) => GlobalHeaderConfig
  ) => void;
  onUpdateFooter: (updater: (prev: GlobalFooterConfig) => GlobalFooterConfig) => void;
  onSaveHeaderAndFooter: () => void;
  onNavigateToChannels: () => void;
  onNavigateToMediaVault: () => void;
  isCoreFieldDirty: (field: keyof WebsitePageContent) => boolean;
  isSectionDirty: (sectionId: string, originalIndex: number) => boolean;
  isSectionFieldDirty: (
    sectionId: string,
    originalIndex: number,
    field: keyof PageSectionItem
  ) => boolean;
}

export default function AdminCmsStudioView({
  pagesContent,
  selectedPageId,
  activePage,
  activeTitle,
  activeSlug,
  activeLiveLink,
  dirtyPageIds,
  isActivePageDirty,
  isCoreHeroDirty,
  isSavingCms,
  savingSectionKey,
  editableSections,
  collapsedSections,
  headerConfig,
  savedHeaderConfig,
  footerConfig,
  savedFooterConfig,
  mediaAssets,
  aboutPageData,
  savedAboutPageData,
  onUpdateAboutPageData,
  solutionsData,
  savedSolutionsData,
  onUpdateSolutionsData,
  partnersRegistry,
  savedPartnersRegistry,
  onUpdatePartnersRegistry,
  homeTestimonials,
  savedHomeTestimonials,
  onUpdateHomeTestimonials,
  homeExecutionEngine,
  savedHomeExecutionEngine,
  onUpdateHomeExecutionEngine,
  homeSolutionsHub,
  savedHomeSolutionsHub,
  onUpdateHomeSolutionsHub,
  homeStorefront,
  savedHomeStorefront,
  onUpdateHomeStorefront,
  finalCta,
  savedFinalCta,
  onUpdateFinalCta,
  savedActivePage,
  careerRoles = [],
  onCreateCareerRole,
  onUpdateCareerRole,
  onDeleteCareerRole,
  onRequestPageChange,
  onSaveAll,
  onSaveCoreHero,
  onSaveSection,
  onSaveFinalCta,
  onSaveAboutSlice,
  onSaveSolutionsSlice,
  onSavePartnersSection,
  onDiscardPageChanges,
  onUpdateActivePage,
  onUpdateSection,
  onAddBullet,
  onUpdateBullet,
  onDeleteBullet,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
  onToggleCollapseSection,
  onToggleCollapseAll,
  onExpandSection,
  onUpdateHeader,
  onUpdateFooter,
  onSaveHeaderAndFooter,
  onNavigateToChannels,
  onNavigateToMediaVault,
  isCoreFieldDirty,
  isSectionDirty,
  isSectionFieldDirty,
}: AdminCmsStudioViewProps) {
  const [pickerTarget, setPickerTarget] = useState<MediaPickerTarget>(null);
  const [pickerCategory, setPickerCategory] = useState<MediaCategory | "all">("all");
  const [pickerQuery, setPickerQuery] = useState("");
  const pickerDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = pickerDialogRef.current;
    if (!dialog) return;
    if (pickerTarget && !dialog.open) {
      dialog.showModal();
    } else if (!pickerTarget && dialog.open) {
      dialog.close();
    }
  }, [pickerTarget]);

  const pickerAssetsPool = useMemo(() => {
    const merged = [...mediaAssets];
    const existingSrcs = new Set(mediaAssets.map((a) => a.src));
    if (!existingSrcs.has(FALLBACK_HERO_CUTOUT_ASSET.src)) {
      merged.unshift(FALLBACK_HERO_CUTOUT_ASSET);
      existingSrcs.add(FALLBACK_HERO_CUTOUT_ASSET.src);
    }
    for (const extra of SITE_MEDIA_FALLBACK_ASSETS) {
      if (!existingSrcs.has(extra.src)) {
        merged.push(extra);
        existingSrcs.add(extra.src);
      }
    }
    return merged;
  }, [mediaAssets]);

  const filteredVaultAssets = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return pickerAssetsPool.filter((asset) => {
      const catMatch = pickerCategory === "all" || asset.category === pickerCategory;
      const queryMatch =
        !q ||
        asset.name.toLowerCase().includes(q) ||
        asset.src.toLowerCase().includes(q) ||
        asset.tags.some((t) => t.toLowerCase().includes(q));
      return catMatch && queryMatch;
    });
  }, [pickerAssetsPool, pickerCategory, pickerQuery]);

  const updateSectionMetaKey = (
    sectionIndex: number,
    metaKey: string,
    nextValue: unknown
  ) => {
    const existingMeta =
      (activePage.sections[sectionIndex]?.meta as Record<string, unknown> | undefined) ||
      {};
    const nextMeta = { ...existingMeta };
    if (nextValue === undefined) {
      delete nextMeta[metaKey];
    } else {
      nextMeta[metaKey] = nextValue;
    }
    onUpdateSection(sectionIndex, "meta", nextMeta);
  };

  const handleSelectAssetFromVault = (asset: MediaAssetItem) => {
    if (!pickerTarget) return;

    if (pickerTarget.type === "hero-single") {
      onUpdateActivePage("heroImageUrl", asset.src);
    } else if (pickerTarget.type === "section-single") {
      onUpdateSection(pickerTarget.sectionIndex, "imageUrl", asset.src);
      onUpdateSection(pickerTarget.sectionIndex, "imageAlt", asset.alt);
    } else if (pickerTarget.type === "hero-logo") {
      const nextLogos = [...pickerTarget.currentLogos];
      const entry: LogoSlotItem = {
        id: asset.id,
        name: asset.name,
        src: asset.src,
        alt: asset.alt,
      };
      if (pickerTarget.logoIndex === null) {
        nextLogos.push(entry);
      } else {
        nextLogos[pickerTarget.logoIndex] = entry;
      }
      updateSectionMetaKey(
        pickerTarget.sectionIndex,
        pickerTarget.metaKey,
        nextLogos
      );
    } else if (pickerTarget.type === "section-logo") {
      const nextLogos = [...pickerTarget.currentLogos];
      const entry: LogoSlotItem = {
        id: asset.id,
        name: asset.name,
        src: asset.src,
        alt: asset.alt,
      };
      if (pickerTarget.logoIndex === null) {
        nextLogos.push(entry);
      } else {
        nextLogos[pickerTarget.logoIndex] = entry;
      }
      updateSectionMetaKey(pickerTarget.sectionIndex, "logos", nextLogos);
    } else if (pickerTarget.type === "testimonial-logo") {
      const nextStories = homeTestimonials.map((story, idx) =>
        idx === pickerTarget.storyIndex ? { ...story, logoSrc: asset.src } : story
      );
      onUpdateHomeTestimonials(nextStories);
    } else if (pickerTarget.type === "execution-avatar" && homeExecutionEngine) {
      onUpdateHomeExecutionEngine({
        ...homeExecutionEngine,
        authorAvatar: asset.src,
      });
    } else if (pickerTarget.type === "execution-stage" && homeExecutionEngine) {
      const defaults = [
        "/images/how-we-execute/stage-1.jpg",
        "/images/how-we-execute/stage-2.jpg",
        "/images/how-we-execute/stage-3.jpg",
        "/images/how-we-execute/stage-4.jpg",
      ];
      const nextStageImages = defaults.map(
        (d, i) => homeExecutionEngine.stageImages?.[i] || d
      );
      nextStageImages[pickerTarget.stageIndex] = asset.src;
      onUpdateHomeExecutionEngine({
        ...homeExecutionEngine,
        stageImages: nextStageImages,
      });
    } else if (pickerTarget.type === "storefront-logo" && homeStorefront) {
      onUpdateHomeStorefront({
        ...homeStorefront,
        quoteLogo: asset.src,
      });
    } else if (pickerTarget.type === "header-logo") {
      onUpdateHeader((prev) => ({ ...prev, logoUrl: asset.src }));
    } else if (pickerTarget.type === "footer-logo") {
      onUpdateFooter((prev) => ({ ...prev, logoUrl: asset.src }));
    } else if (pickerTarget.type === "footer-cloud-logo") {
      onUpdateFooter((prev) => {
        const base =
          prev.cloudLogos && prev.cloudLogos.length > 0
            ? [...prev.cloudLogos]
            : [
                { name: "AWS", src: "/media/logos/cloud/aws.svg" },
                { name: "Azure", src: "/media/logos/cloud/microsoft-azure.svg" },
                { name: "GCP", src: "/media/logos/cloud/google-cloud.svg" },
              ];
        base[pickerTarget.index] = {
          name: asset.name,
          src: asset.src,
        };
        return { ...prev, cloudLogos: base };
      });
    } else if (pickerTarget.type === "about-founder" && aboutPageData) {
      onUpdateAboutPageData({
        ...aboutPageData,
        founder: { ...aboutPageData.founder, avatar: asset.src },
      });
    } else if (pickerTarget.type === "about-team-member" && aboutPageData) {
      const nextStars = aboutPageData.team.stars.map((m, i) =>
        i === pickerTarget.memberIndex ? { ...m, image: asset.src } : m
      );
      onUpdateAboutPageData({
        ...aboutPageData,
        team: { ...aboutPageData.team, stars: nextStars },
      });
    } else if (pickerTarget.type === "about-client-logo" && aboutPageData) {
      const nextItems = [...aboutPageData.clients.items];
      if (pickerTarget.clientIndex === null) {
        nextItems.push({
          name: asset.name,
          logoSrc: asset.src,
          domain: "Enterprise SaaS",
        });
      } else {
        const existing = nextItems[pickerTarget.clientIndex];
        nextItems[pickerTarget.clientIndex] = {
          ...existing,
          name: existing?.name || asset.name,
          logoSrc: asset.src,
        };
      }
      onUpdateAboutPageData({
        ...aboutPageData,
        clients: { ...aboutPageData.clients, items: nextItems },
      });
    } else if (pickerTarget.type === "about-philosophy-avatar" && aboutPageData) {
      onUpdateAboutPageData({
        ...aboutPageData,
        philosophy: { ...aboutPageData.philosophy, authorAvatar: asset.src },
      });
    } else if (
      pickerTarget.type === "storefront-row1-logo" &&
      solutionsData?.storefront
    ) {
      const nextRow1 = [...solutionsData.storefront.row1Logos];
      const entry = { name: asset.name, src: asset.src };
      if (pickerTarget.index === null) nextRow1.push(entry);
      else nextRow1[pickerTarget.index] = entry;
      onUpdateSolutionsData({
        ...solutionsData,
        storefront: { ...solutionsData.storefront, row1Logos: nextRow1 },
      });
    } else if (
      pickerTarget.type === "storefront-row2-logo" &&
      solutionsData?.storefront
    ) {
      const nextRow2 = [...solutionsData.storefront.row2Logos];
      const entry = { name: asset.name, src: asset.src };
      if (pickerTarget.index === null) nextRow2.push(entry);
      else nextRow2[pickerTarget.index] = entry;
      onUpdateSolutionsData({
        ...solutionsData,
        storefront: { ...solutionsData.storefront, row2Logos: nextRow2 },
      });
    } else if (
      pickerTarget.type === "storefront-story-logo" &&
      solutionsData?.storefront
    ) {
      const nextStories = solutionsData.storefront.stories.map((s, i) =>
        i === pickerTarget.storyIndex ? { ...s, logoSrc: asset.src } : s
      );
      onUpdateSolutionsData({
        ...solutionsData,
        storefront: { ...solutionsData.storefront, stories: nextStories },
      });
    } else if (
      pickerTarget.type === "storefront-phase-visual" &&
      solutionsData?.storefront
    ) {
      const basePhases =
        solutionsData.storefront.journeyPhases &&
        solutionsData.storefront.journeyPhases.length > 0
          ? solutionsData.storefront.journeyPhases
          : DEFAULT_STOREFRONT_JOURNEY_PHASES;
      const nextPhases = basePhases.map((p, i) =>
        i === pickerTarget.phaseIndex
          ? { ...p, visualSrc: asset.src, visualAlt: asset.alt || p.visualAlt }
          : p
      );
      onUpdateSolutionsData({
        ...solutionsData,
        storefront: { ...solutionsData.storefront, journeyPhases: nextPhases },
      });
    } else if (pickerTarget.type === "partner-dossier-logo" && partnersRegistry) {
      const nextDossiers = partnersRegistry.dossiers.map((d) =>
        d.id === pickerTarget.dossierId ? { ...d, logo: asset.src } : d
      );
      onUpdatePartnersRegistry({ dossiers: nextDossiers });
    } else if (pickerTarget.type === "careers-bottom-avatar") {
      onUpdateSection(pickerTarget.sectionIndex, "imageUrl", asset.src);
      onUpdateSection(pickerTarget.sectionIndex, "imageAlt", asset.alt);
    }

    pickerDialogRef.current?.close();
    setPickerTarget(null);
    setPickerQuery("");
  };

  const handleRemoveLogo = (
    sectionIndex: number,
    metaKey: "heroCloudLogos" | "partnerLogos" | "logos",
    currentLogos: LogoSlotItem[],
    removeIdx: number
  ) => {
    const nextLogos = currentLogos.filter((_, idx) => idx !== removeIdx);
    updateSectionMetaKey(sectionIndex, metaKey, nextLogos);
  };

  const fieldHighlightClass = (isDirty: boolean) =>
    isDirty
      ? "border-amber-400 bg-amber-50/45 ring-1 ring-amber-300/70"
      : "border-slate-200 bg-white hover:border-slate-300";

  const scrollToBlock = (elementId: string, sectionIdToExpand?: string) => {
    if (sectionIdToExpand) {
      onExpandSection(sectionIdToExpand);
    }
    requestAnimationFrame(() => {
      document
        .getElementById(elementId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const isStandardPage =
    selectedPageId !== "page-header-footer" && selectedPageId !== "page-resources";

  const heroMediaInfo = useMemo(
    () => getLiveSpaceMedia(activePage, mediaAssets),
    [activePage, mediaAssets]
  );

  const findAssetName = (src: string) =>
    pickerAssetsPool.find((a) => a.src === src)?.name || src;

  const isHeroLogosDirty =
    heroMediaInfo.hasLogoCollection &&
    heroMediaInfo.logoHostSectionIndex !== undefined &&
    heroMediaInfo.logoHostSectionIndex >= 0 &&
    isSectionFieldDirty(
      activePage.sections[heroMediaInfo.logoHostSectionIndex]?.id || "",
      heroMediaInfo.logoHostSectionIndex,
      "meta"
    );

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      {/* ── LEFT RAIL: OPEN PAGE NAVIGATOR & SECTION OUTLINE (NO BOX, NO INNER SCROLL) ── */}
      <aside className="w-full lg:w-60 xl:w-64 shrink-0 pt-0.5">
        <div className="px-1.5 pb-2.5 mb-2 border-b border-slate-200/80 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Site Pages &amp; Elements
          </span>
          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-white text-slate-600 border border-slate-200/70">
            {pagesContent.length}
          </span>
        </div>

        <div className="space-y-0.5">
          {pagesContent.map((page) => {
            const isSelected = selectedPageId === page.id;
            const isHeaderFooter = page.id === "page-header-footer";
            const isDirty = dirtyPageIds.has(page.id);

            return (
              <div key={page.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => onRequestPageChange(page.id)}
                  className={`w-full px-3 py-2 rounded-lg text-left transition flex items-center justify-between gap-2 cursor-pointer ${
                    isDirty
                      ? isSelected
                        ? "bg-amber-50 border border-amber-300 text-amber-950 shadow-2xs"
                        : "bg-amber-50/70 border border-amber-200/80 text-amber-900 hover:bg-amber-50"
                      : isSelected
                      ? "bg-white text-[#008BF8] font-semibold border border-slate-200/90 shadow-2xs"
                      : "text-slate-700 hover:bg-white/75"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          isDirty
                            ? "bg-amber-500"
                            : isHeaderFooter
                            ? "bg-[#008BF8]"
                            : page.status === "published"
                            ? "bg-emerald-500"
                            : page.status === "draft"
                            ? "bg-amber-400"
                            : "bg-sky-400"
                        }`}
                      />
                      <span className="text-xs font-semibold truncate">
                        {isHeaderFooter ? "Global Footer" : page.title}
                      </span>
                    </div>
                    <span className="text-[10.5px] font-mono text-slate-400 pl-3.5 block truncate">
                      {isHeaderFooter ? "Header & Footer" : page.slug}
                    </span>
                  </div>

                  {isDirty && (
                    <span className="text-[9.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-900 shrink-0">
                      Edited
                    </span>
                  )}
                </button>

                {/* Inline Section Jump Outline */}
                {isSelected && isHeaderFooter && (
                  <div className="ml-3 pl-3 border-l border-slate-200 py-1 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => scrollToBlock("cms-section-footer-brand")}
                      className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                    >
                      <span className="truncate">Brand Logos &amp; Bio</span>
                      <ImageIcon className="w-3 h-3 text-[#008BF8] shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToBlock("cms-section-footer-social")}
                      className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                    >
                      <span className="truncate">Social Channels</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToBlock("cms-section-footer-contact")}
                      className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                    >
                      <span className="truncate">Newsletter &amp; Contact</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToBlock("cms-section-footer-links")}
                      className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                    >
                      <span className="truncate">Footer Link Columns</span>
                    </button>
                  </div>
                )}

                {isSelected && isStandardPage && (
                  <div className="ml-3 pl-3 border-l border-slate-200 py-1 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => scrollToBlock("cms-core-hero")}
                      className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                    >
                      <span className="truncate">Core &amp; Hero</span>
                      <span className="flex items-center gap-1 shrink-0">
                        {heroMediaInfo.hasLiveImages && (
                          <ImageIcon className="w-3 h-3 text-[#008BF8]" />
                        )}
                        {(isCoreHeroDirty || isHeroLogosDirty) && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        )}
                      </span>
                    </button>
                    {activePage.id === "page-about" && aboutPageData ? (
                      <>
                        {[
                          { id: "cms-section-about-journey", label: "The SaaSNova Story", img: false },
                          { id: "cms-section-about-founder", label: "Founder & CEO Spotlight", img: true },
                          { id: "cms-section-about-team", label: "Operating Bench Team", img: true },
                          { id: "cms-section-about-clients", label: "Client Logos Wall", img: true },
                          { id: "cms-section-about-philosophy", label: "Closing Philosophy CTA", img: true },
                        ].map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => scrollToBlock(item.id)}
                            className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                          >
                            <span className="truncate">{item.label}</span>
                            {item.img && <ImageIcon className="w-3 h-3 text-[#008BF8] shrink-0" />}
                          </button>
                        ))}
                      </>
                    ) : (
                      <>
                        {activePage.id === "page-storefront" && solutionsData?.storefront ? (
                          <>
                            <button
                              type="button"
                              onClick={() => scrollToBlock("cms-section-storefront-marquee")}
                              className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                            >
                              <span className="truncate">Ecosystem Marquee</span>
                              <ImageIcon className="w-3 h-3 text-[#008BF8] shrink-0" />
                            </button>
                            <button
                              type="button"
                              onClick={() => scrollToBlock("cms-section-storefront-journey")}
                              className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                            >
                              <span className="truncate">Storefront Journey</span>
                              <ImageIcon className="w-3 h-3 text-[#008BF8] shrink-0" />
                            </button>
                            <button
                              type="button"
                              onClick={() => scrollToBlock("cms-section-storefront-stories")}
                              className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                            >
                              <span className="truncate">Executive Testimonials</span>
                              <ImageIcon className="w-3 h-3 text-[#008BF8] shrink-0" />
                            </button>
                            <button
                              type="button"
                              onClick={() => scrollToBlock("cms-section-storefront-cta")}
                              className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                            >
                              <span className="truncate">Closing CTA</span>
                            </button>
                          </>
                        ) : activePage.id === "page-partners" && partnersRegistry ? (
                          <>
                            <button
                              type="button"
                              onClick={() => scrollToBlock("cms-section-partners-registry")}
                              className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                            >
                              <span className="truncate">Partner Logos &amp; Dossiers</span>
                              <ImageIcon className="w-3 h-3 text-[#008BF8] shrink-0" />
                            </button>
                            <button
                              type="button"
                              onClick={() => scrollToBlock("cms-section-partners-copy")}
                              className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                            >
                              <span className="truncate">Headings &amp; Closing CTAs</span>
                            </button>
                          </>
                        ) : activePage.id === "page-growth" ||
                          activePage.id === "page-fractional" ||
                          activePage.id === "page-systems" ? (
                          <button
                            type="button"
                            onClick={() => scrollToBlock("cms-section-solutions-catalog")}
                            className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                          >
                            <span className="truncate">Switcher &amp; S-Curve Stages</span>
                          </button>
                        ) : activePage.id === "page-careers" ? (
                          <>
                            <button
                              type="button"
                              onClick={() => scrollToBlock("cms-section-open-roles-header")}
                              className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                            >
                              <span className="truncate">Open Roles Header</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => scrollToBlock("cms-section-careers-roles")}
                              className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                            >
                              <span className="truncate">Open Roles Registry</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => scrollToBlock("cms-section-open-application")}
                              className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                            >
                              <span className="truncate">Open Application CTA</span>
                              <ImageIcon className="w-3 h-3 text-[#008BF8] shrink-0" />
                            </button>
                          </>
                        ) : (
                        editableSections.map(({ section, originalIndex }) => {
                          const secDirty = isSectionDirty(section.id, originalIndex);
                          const secMedia = getLiveSpaceMedia(
                            activePage,
                            mediaAssets,
                            section,
                            originalIndex
                          );
                          return (
                            <button
                              key={section.id}
                              type="button"
                              onClick={() =>
                                scrollToBlock(`cms-section-${section.id}`, section.id)
                              }
                              className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                            >
                              <span className="truncate">{section.name}</span>
                              <span className="flex items-center gap-1 shrink-0">
                                {secMedia.hasLiveImages && (
                                  <ImageIcon className="w-3 h-3 text-[#008BF8]" />
                                )}
                                {secDirty && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                )}
                              </span>
                            </button>
                          );
                        })
                        )}
                      </>
                    )}
                    {activePage.id === "page-home" && finalCta && (
                      <button
                        type="button"
                        onClick={() => scrollToBlock("cms-final-cta")}
                        className="w-full px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-[#008BF8] hover:bg-white transition flex items-center justify-between gap-1.5 cursor-pointer text-left"
                      >
                        <span className="truncate">Closing Final CTA</span>
                        {JSON.stringify(finalCta) !== JSON.stringify(savedFinalCta) && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* ── RIGHT EDITOR CANVAS ── */}
      <div className="flex-1 min-w-0 w-full space-y-4">
        {/* Single Sticky Editor Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 rounded-xl bg-white border border-slate-200/85">
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-[#0F1923] tracking-tight">
                {activeTitle}
              </h1>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#F5F7FB] text-slate-600 border border-slate-200/70">
                {activeSlug}
              </span>
              {isActivePageDirty ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Unsaved Edits
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                  <CheckCircle2 className="w-3 h-3" />
                  Saved
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate">
              Last updated: {activePage.lastUpdated} · {activePage.updatedBy}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
            <Link
              href={activeLiveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#008BF8] hover:border-[#008BF8] hover:bg-[#F5F7FB] transition whitespace-nowrap shrink-0"
              title={
                isActivePageDirty
                  ? `Open ${activeTitle} in a new tab (save changes first to see latest edits live)`
                  : `Open ${activeTitle} in a new browser tab`
              }
            >
              <span>Preview Live</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </Link>

            {isActivePageDirty && (
              <button
                type="button"
                onClick={() => onDiscardPageChanges(selectedPageId)}
                className="inline-flex items-center justify-center h-9 px-3 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-900 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                Discard
              </button>
            )}

            <button
              type="button"
              onClick={onSaveAll}
              disabled={isSavingCms}
              className={`inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 ${
                isActivePageDirty
                  ? "bg-amber-500 hover:bg-amber-600 text-white ring-2 ring-amber-300/70"
                  : "bg-[#008BF8] hover:bg-[#0077D6] text-white"
              }`}
            >
              <Save className="w-3.5 h-3.5 shrink-0" />
              <span>{isSavingCms ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Page Workspace */}
        {selectedPageId === "page-header-footer" && (
          <AdminNavMenuEditor
            headerConfig={headerConfig}
            savedHeaderConfig={savedHeaderConfig}
            onChange={onUpdateHeader}
            onSave={onSaveHeaderAndFooter}
            saving={isSavingCms}
          />
        )}
        {selectedPageId === "page-header-footer" && (
          <AdminHeaderFooterCombinedView
            headerConfig={headerConfig}
            savedHeaderConfig={savedHeaderConfig}
            footerConfig={footerConfig}
            savedFooterConfig={savedFooterConfig}
            onUpdateFooter={onUpdateFooter}
            onSave={onSaveHeaderAndFooter}
            saving={isSavingCms}
            onPickBrandLogo={(logoType) => {
              setPickerCategory("brand_badges");
              setPickerTarget({ type: logoType });
            }}
            onPickFooterCloudLogo={(index) => {
              setPickerCategory("cloud_partners");
              setPickerTarget({ type: "footer-cloud-logo", index });
            }}
            hideHeader
          />
        )}

        {selectedPageId === "page-resources" && (
          <AdminResourcesStageView
            activePage={activePage}
            onUpdatePage={onUpdateActivePage}
            onUpdateSection={onUpdateSection}
            onSave={onSaveAll}
            onNavigateToChannels={onNavigateToChannels}
            hideHeader
          />
        )}

        {isStandardPage && (
          <div className="space-y-5">
            {/* ── MODULE 1: PAGE CORE & HERO SETTINGS ── */}
            <section
              id="cms-core-hero"
              className={`p-5 rounded-xl bg-white border transition-all space-y-4 scroll-mt-20 ${
                isCoreHeroDirty || isHeroLogosDirty
                  ? "border-amber-400 ring-2 ring-amber-400/20"
                  : "border-slate-200/85"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-[#0F1923]">
                    {activePage.title} Core &amp; Hero Settings
                  </h2>
                  {heroMediaInfo.hasLiveImages && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[#008BF8]/10 text-[#008BF8]">
                      <ImageIcon className="w-3 h-3" />
                      Has Live Images
                    </span>
                  )}
                  {(isCoreHeroDirty || isHeroLogosDirty) && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Edited · Unsaved
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs">
                  {(isCoreHeroDirty || isHeroLogosDirty) && (
                    <button
                      type="button"
                      onClick={onSaveCoreHero}
                      disabled={savingSectionKey === "core-hero" || isSavingCms}
                      className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                    >
                      <Save className="w-3 h-3 shrink-0" />
                      <span>
                        {savingSectionKey === "core-hero" ? "Saving..." : "Save Section"}
                      </span>
                    </button>
                  )}
                  <span className="text-slate-500 font-medium">Status:</span>
                  <select
                    value={activePage.status}
                    onChange={(e) => onUpdateActivePage("status", e.target.value)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg border focus:outline-hidden transition ${
                      isCoreFieldDirty("status")
                        ? "border-amber-400 bg-amber-50 text-amber-900"
                        : "border-slate-200 bg-[#F5F7FB]"
                    }`}
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Page Display Title
                  </label>
                  <input
                    type="text"
                    value={activePage.title}
                    onChange={(e) => onUpdateActivePage("title", e.target.value)}
                    className={`w-full px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition text-[#0F1923] ${fieldHighlightClass(
                      isCoreFieldDirty("title")
                    )}`}
                  />
                </div>

                {activePage.id !== "page-home" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Hero Category Eyebrow Pill
                  </label>
                  <input
                    type="text"
                    value={activePage.heroEyebrow || ""}
                    onChange={(e) => onUpdateActivePage("heroEyebrow", e.target.value)}
                    placeholder="Enter eyebrow text"
                    className={`w-full px-3.5 py-2 text-xs sm:text-sm rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition text-[#0F1923] ${fieldHighlightClass(
                      isCoreFieldDirty("heroEyebrow")
                    )}`}
                  />
                </div>
                )}

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Hero Main Headline (H1)
                  </label>
                  <input
                    type="text"
                    value={activePage.heroTitle}
                    onChange={(e) => onUpdateActivePage("heroTitle", e.target.value)}
                    className={`w-full px-3.5 py-2.5 text-sm sm:text-base font-bold text-[#0F1923] rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition ${fieldHighlightClass(
                      isCoreFieldDirty("heroTitle")
                    )}`}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Hero Subtitle / Narrative Lead
                  </label>
                  <textarea
                    rows={3}
                    value={activePage.heroSubtitle}
                    onChange={(e) => onUpdateActivePage("heroSubtitle", e.target.value)}
                    className={`w-full px-3.5 py-2 text-xs sm:text-sm text-slate-700 rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden leading-relaxed transition ${fieldHighlightClass(
                      isCoreFieldDirty("heroSubtitle")
                    )}`}
                  />
                </div>

                {HERO_CTA_PAGE_IDS.has(activePage.id) && (
                <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Hero Primary CTA Label
                  </label>
                  <input
                    type="text"
                    value={activePage.heroCtaText || ""}
                    onChange={(e) => onUpdateActivePage("heroCtaText", e.target.value)}
                    placeholder="Enter primary button label"
                    className={`w-full px-3.5 py-2 text-xs rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition text-[#0F1923] ${fieldHighlightClass(
                      isCoreFieldDirty("heroCtaText")
                    )}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Hero Primary CTA Link
                  </label>
                  <input
                    type="text"
                    value={activePage.heroCtaLink || ""}
                    onChange={(e) => onUpdateActivePage("heroCtaLink", e.target.value)}
                    placeholder="Enter a page route or full URL"
                    className={`w-full px-3.5 py-2 text-xs font-mono rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition text-[#0F1923] ${fieldHighlightClass(
                      isCoreFieldDirty("heroCtaLink")
                    )}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Hero Secondary CTA Label (Optional)
                  </label>
                  <input
                    type="text"
                    value={activePage.heroSecondaryCtaText || ""}
                    onChange={(e) =>
                      onUpdateActivePage("heroSecondaryCtaText", e.target.value)
                    }
                    placeholder="Enter secondary button label"
                    className={`w-full px-3.5 py-2 text-xs rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition text-[#0F1923] ${fieldHighlightClass(
                      isCoreFieldDirty("heroSecondaryCtaText")
                    )}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Hero Secondary CTA Link (Optional)
                  </label>
                  <input
                    type="text"
                    value={activePage.heroSecondaryCtaLink || ""}
                    onChange={(e) =>
                      onUpdateActivePage("heroSecondaryCtaLink", e.target.value)
                    }
                    placeholder={
                      activePage.id === "page-home"
                        ? "YouTube link or video ID for the briefing video"
                        : "e.g. #briefing or /solutions/storefront"
                    }
                    className={`w-full px-3.5 py-2 text-xs font-mono rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition text-[#0F1923] ${fieldHighlightClass(
                      isCoreFieldDirty("heroSecondaryCtaLink")
                    )}`}
                  />
                </div>
                </>
                )}

                {/* Clickable Hero Image & Logo Placeholders */}
                {heroMediaInfo.hasLiveImages && (
                  <div className="md:col-span-2 space-y-4">
                    {heroMediaInfo.hasSingleImage && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-xs font-semibold text-slate-700">
                            {heroMediaInfo.slotTitle} (Live Site Image)
                          </label>
                          {heroMediaInfo.defaultSrc &&
                            heroMediaInfo.currentSrc !== heroMediaInfo.defaultSrc && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateActivePage(
                                    "heroImageUrl",
                                    heroMediaInfo.defaultSrc || ""
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#008BF8] cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Reset to default</span>
                              </button>
                            )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setPickerCategory(
                              heroMediaInfo.slotTitle.toLowerCase().includes("portrait")
                                ? "headshots"
                                : "all"
                            );
                            setPickerTarget({ type: "hero-single" });
                          }}
                          className={`w-full p-3.5 rounded-xl border-2 border-dashed text-left transition cursor-pointer flex items-center gap-4 group ${
                            isCoreFieldDirty("heroImageUrl")
                              ? "border-amber-400 bg-amber-50/45"
                              : "border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] hover:bg-[#008BF8]/4"
                          }`}
                        >
                          <div className="w-20 h-20 rounded-xl border border-slate-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                            {heroMediaInfo.currentSrc ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={heroMediaInfo.currentSrc}
                                alt={heroMediaInfo.slotTitle}
                                className="w-full h-full object-contain p-1"
                              />
                            ) : (
                              <ImageIcon className="w-6 h-6 text-slate-300" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs sm:text-sm font-bold text-[#0F1923] group-hover:text-[#008BF8] transition">
                                {heroMediaInfo.currentSrc
                                  ? findAssetName(heroMediaInfo.currentSrc)
                                  : `Choose ${heroMediaInfo.slotTitle}`}
                              </span>
                              <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[#008BF8]">
                                Pick from Media Vault
                              </span>
                            </div>
                            <p className="text-[11px] font-mono text-slate-400 truncate">
                              {heroMediaInfo.currentSrc || "No image selected"}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {heroMediaInfo.label}
                            </p>
                          </div>
                        </button>
                      </div>
                    )}

                    {/* Hero / Page-Level Clickable Logo Slots */}
                    {heroMediaInfo.hasLogoCollection &&
                      heroMediaInfo.logoHostSectionIndex !== undefined &&
                      heroMediaInfo.logoHostSectionIndex >= 0 &&
                      heroMediaInfo.logoMetaKey &&
                      heroMediaInfo.logoMetaKey !== "logos" && (
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-xs font-semibold text-slate-700">
                              {heroMediaInfo.logosTitle} (Click any logo to change from Media Vault)
                            </label>
                            {heroMediaInfo.isLogosCustomized && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSectionMetaKey(
                                    heroMediaInfo.logoHostSectionIndex!,
                                    heroMediaInfo.logoMetaKey!,
                                    undefined
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#008BF8] cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Reset logos</span>
                              </button>
                            )}
                          </div>

                          <div
                            className={`p-3.5 rounded-xl border-2 border-dashed space-y-2 ${
                              isHeroLogosDirty
                                ? "border-amber-400 bg-amber-50/45"
                                : "border-slate-300 bg-[#F5F7FB]/70"
                            }`}
                          >
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                              {heroMediaInfo.logos.map((logo, idx) => (
                                <div
                                  key={`${logo.id}-${idx}`}
                                  className="relative group rounded-lg bg-white border border-slate-200/90 hover:border-[#008BF8] transition overflow-hidden"
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPickerCategory(
                                        heroMediaInfo.logoMetaKey === "heroCloudLogos"
                                          ? "cloud_partners"
                                          : "all"
                                      );
                                      setPickerTarget({
                                        type: "hero-logo",
                                        sectionIndex: heroMediaInfo.logoHostSectionIndex!,
                                        metaKey: heroMediaInfo.logoMetaKey as
                                          | "heroCloudLogos"
                                          | "partnerLogos",
                                        logoIndex: idx,
                                        currentLogos: heroMediaInfo.logos,
                                        title: heroMediaInfo.logosTitle,
                                      });
                                    }}
                                    className="w-full p-2.5 text-left flex flex-col items-center gap-1.5 cursor-pointer"
                                    title="Click to replace logo from Media Vault"
                                  >
                                    <div className="h-10 w-full flex items-center justify-center bg-[#F5F7FB] rounded-md p-1.5">
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={logo.src}
                                        alt={logo.alt || logo.name}
                                        className="max-h-7 max-w-full object-contain"
                                      />
                                    </div>
                                    <span className="text-[11px] font-semibold text-[#0F1923] group-hover:text-[#008BF8] truncate w-full text-center">
                                      {logo.name}
                                    </span>
                                    <span className="text-[10px] text-[#008BF8] font-medium">
                                      Replace
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveLogo(
                                        heroMediaInfo.logoHostSectionIndex!,
                                        heroMediaInfo.logoMetaKey!,
                                        heroMediaInfo.logos,
                                        idx
                                      )
                                    }
                                    className="absolute top-1.5 right-1.5 p-1 rounded-md bg-white/90 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200/70 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                                    title="Remove logo"
                                    aria-label={`Remove ${logo.name}`}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}

                              <button
                                type="button"
                                onClick={() => {
                                  setPickerCategory(
                                    heroMediaInfo.logoMetaKey === "heroCloudLogos"
                                      ? "cloud_partners"
                                      : "all"
                                  );
                                  setPickerTarget({
                                    type: "hero-logo",
                                    sectionIndex: heroMediaInfo.logoHostSectionIndex!,
                                    metaKey: heroMediaInfo.logoMetaKey as
                                      | "heroCloudLogos"
                                      | "partnerLogos",
                                    logoIndex: null,
                                    currentLogos: heroMediaInfo.logos,
                                    title: heroMediaInfo.logosTitle,
                                  });
                                }}
                                className="min-h-[92px] rounded-lg border-2 border-dashed border-slate-300 hover:border-[#008BF8] bg-white/70 hover:bg-[#008BF8]/5 flex flex-col items-center justify-center gap-1 text-slate-500 hover:text-[#008BF8] transition cursor-pointer p-2"
                              >
                                <Plus className="w-4 h-4" />
                                <span className="text-[11px] font-semibold">
                                  Add Logo
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    SEO Meta Title
                  </label>
                  <input
                    type="text"
                    value={activePage.metaTitle || ""}
                    onChange={(e) => onUpdateActivePage("metaTitle", e.target.value)}
                    placeholder="Enter SEO meta title"
                    className={`w-full px-3.5 py-2 text-xs text-slate-700 rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition ${fieldHighlightClass(
                      isCoreFieldDirty("metaTitle")
                    )}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    SEO Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={activePage.metaDescription}
                    onChange={(e) => onUpdateActivePage("metaDescription", e.target.value)}
                    className={`w-full px-3.5 py-2 text-xs text-slate-600 rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition ${fieldHighlightClass(
                      isCoreFieldDirty("metaDescription")
                    )}`}
                  />
                </div>
              </div>
            </section>

            {/* ── MODULE 2: PAGE SECTIONS & LIVE DATA EDITORS ── */}
            {activePage.id === "page-about" && aboutPageData ? (
              <AboutPageLiveEditor
                data={aboutPageData}
                saved={savedAboutPageData}
                onChange={onUpdateAboutPageData}
                onSaveSlice={onSaveAboutSlice}
                savingSectionKey={savingSectionKey}
                onOpenImagePicker={(target) => {
                  if (target.kind === "about-founder") {
                    setPickerCategory("headshots");
                    setPickerTarget({ type: "about-founder" });
                  } else if (target.kind === "about-team-member") {
                    setPickerCategory("headshots");
                    setPickerTarget({
                      type: "about-team-member",
                      memberIndex: target.memberIndex,
                      memberName: target.memberName,
                    });
                  } else if (target.kind === "about-client-logo") {
                    setPickerCategory("client_logos");
                    setPickerTarget({
                      type: "about-client-logo",
                      clientIndex: target.clientIndex,
                    });
                  } else {
                    setPickerCategory("headshots");
                    setPickerTarget({ type: "about-philosophy-avatar" });
                  }
                }}
              />
            ) : activePage.id === "page-storefront" && solutionsData?.storefront ? (
              <StorefrontPageLiveEditor
                storefront={solutionsData.storefront}
                savedStorefront={savedSolutionsData?.storefront}
                onChangeStorefront={(nextStorefront) =>
                  onUpdateSolutionsData({
                    ...solutionsData,
                    storefront: nextStorefront,
                  })
                }
                onSaveSlice={onSaveSolutionsSlice}
                savingSectionKey={savingSectionKey}
                onOpenLogoPicker={(target) => {
                  if (target.kind === "storefront-row1-logo") {
                    setPickerCategory("client_logos");
                    setPickerTarget({
                      type: "storefront-row1-logo",
                      index: target.index,
                    });
                  } else if (target.kind === "storefront-row2-logo") {
                    setPickerCategory("client_logos");
                    setPickerTarget({
                      type: "storefront-row2-logo",
                      index: target.index,
                    });
                  } else if (target.kind === "storefront-phase-visual") {
                    setPickerCategory("all");
                    setPickerTarget({
                      type: "storefront-phase-visual",
                      phaseIndex: target.phaseIndex,
                      phaseTitle: target.phaseTitle,
                    });
                  } else {
                    setPickerCategory("all");
                    setPickerTarget({
                      type: "storefront-story-logo",
                      storyIndex: target.storyIndex,
                      companyName: target.companyName,
                    });
                  }
                }}
              />
            ) : activePage.id === "page-partners" && partnersRegistry ? (
              <PartnersPageLiveEditor
                registry={partnersRegistry}
                savedRegistry={savedPartnersRegistry}
                onChangeRegistry={onUpdatePartnersRegistry}
                onSave={onSavePartnersSection}
                saving={savingSectionKey === "partners-registry" || isSavingCms}
                onOpenDossierLogoPicker={(dossierId, partnerName) => {
                  setPickerCategory(
                    dossierId.includes("-gtm")
                      ? "cloud_partners"
                      : "strategic_alliances"
                  );
                  setPickerTarget({
                    type: "partner-dossier-logo",
                    dossierId,
                    partnerName,
                  });
                }}
              />
            ) : activePage.id === "page-growth" && solutionsData?.growthPrograms ? (
              <SolutionsCatalogLiveEditor
                title="Cloud GTM Program Switchers & S-Curve Flows (Ignite / SuperNova / NovaX)"
                items={solutionsData.growthPrograms.programs}
                savedItems={savedSolutionsData?.growthPrograms?.programs}
                keys={["ignite", "supernova", "novax"]}
                suiteHeadline={
                  solutionsData.growthPrograms.suiteHeadline ??
                  DEFAULT_GROWTH_SUITE_HEADER.headline
                }
                savedSuiteHeadline={
                  savedSolutionsData?.growthPrograms?.suiteHeadline
                }
                suiteSubtitle={
                  solutionsData.growthPrograms.suiteSubtitle ??
                  DEFAULT_GROWTH_SUITE_HEADER.subtitle
                }
                savedSuiteSubtitle={
                  savedSolutionsData?.growthPrograms?.suiteSubtitle
                }
                closingCta={{
                  ...DEFAULT_GROWTH_CTA,
                  ...solutionsData.growthPrograms.closingCta,
                }}
                savedClosingCta={savedSolutionsData?.growthPrograms?.closingCta}
                onChangeSuiteHeader={(headline, subtitle) =>
                  solutionsData.growthPrograms &&
                  onUpdateSolutionsData({
                    ...solutionsData,
                    growthPrograms: {
                      ...solutionsData.growthPrograms,
                      suiteHeadline: headline,
                      suiteSubtitle: subtitle,
                    },
                  })
                }
                onChangeClosingCta={(closingCta) =>
                  solutionsData.growthPrograms &&
                  onUpdateSolutionsData({
                    ...solutionsData,
                    growthPrograms: {
                      ...solutionsData.growthPrograms,
                      closingCta,
                    },
                  })
                }
                onSave={() => onSaveSolutionsSlice("growthPrograms")}
                saving={savingSectionKey === "growthPrograms" || isSavingCms}
                onChange={(nextPrograms) =>
                  onUpdateSolutionsData({
                    ...solutionsData,
                    growthPrograms: {
                      ...solutionsData.growthPrograms,
                      programs: nextPrograms as NonNullable<
                        SolutionsGlobalData["growthPrograms"]
                      >["programs"],
                    },
                  })
                }
              />
            ) : activePage.id === "page-fractional" &&
              solutionsData?.fractionalOperators ? (
              <SolutionsCatalogLiveEditor
                title="Fractional Operator Switchers & S-Curve Flows (PDMaaS / PMMaaS / PALaaS)"
                items={solutionsData.fractionalOperators.services}
                savedItems={savedSolutionsData?.fractionalOperators?.services}
                keys={["pdmaas", "pmmaas", "palaas"]}
                suiteHeadline={
                  solutionsData.fractionalOperators.suiteHeadline ??
                  DEFAULT_FRACTIONAL_SUITE_HEADER.headline
                }
                savedSuiteHeadline={
                  savedSolutionsData?.fractionalOperators?.suiteHeadline
                }
                suiteSubtitle={
                  solutionsData.fractionalOperators.suiteSubtitle ??
                  DEFAULT_FRACTIONAL_SUITE_HEADER.subtitle
                }
                savedSuiteSubtitle={
                  savedSolutionsData?.fractionalOperators?.suiteSubtitle
                }
                closingCta={{
                  ...DEFAULT_FRACTIONAL_CTA,
                  ...solutionsData.fractionalOperators.closingCta,
                }}
                savedClosingCta={
                  savedSolutionsData?.fractionalOperators?.closingCta
                }
                onChangeSuiteHeader={(headline, subtitle) =>
                  solutionsData.fractionalOperators &&
                  onUpdateSolutionsData({
                    ...solutionsData,
                    fractionalOperators: {
                      ...solutionsData.fractionalOperators,
                      suiteHeadline: headline,
                      suiteSubtitle: subtitle,
                    },
                  })
                }
                onChangeClosingCta={(closingCta) =>
                  solutionsData.fractionalOperators &&
                  onUpdateSolutionsData({
                    ...solutionsData,
                    fractionalOperators: {
                      ...solutionsData.fractionalOperators,
                      closingCta,
                    },
                  })
                }
                onSave={() => onSaveSolutionsSlice("fractionalOperators")}
                saving={savingSectionKey === "fractionalOperators" || isSavingCms}
                onChange={(nextServices) =>
                  onUpdateSolutionsData({
                    ...solutionsData,
                    fractionalOperators: {
                      ...solutionsData.fractionalOperators,
                      services: nextServices as NonNullable<
                        SolutionsGlobalData["fractionalOperators"]
                      >["services"],
                    },
                  })
                }
              />
            ) : activePage.id === "page-systems" && solutionsData?.systemsOps ? (
              <SolutionsCatalogLiveEditor
                title="GTM & Ops Switchers & S-Curve Flows (PRMaaS / PCMaaS)"
                items={solutionsData.systemsOps.systems}
                savedItems={savedSolutionsData?.systemsOps?.systems}
                keys={["prmaas", "pcmaas"]}
                suiteHeadline={
                  solutionsData.systemsOps.suiteHeadline ??
                  DEFAULT_SYSTEMS_SUITE_HEADER.headline
                }
                savedSuiteHeadline={savedSolutionsData?.systemsOps?.suiteHeadline}
                suiteSubtitle={
                  solutionsData.systemsOps.suiteSubtitle ??
                  DEFAULT_SYSTEMS_SUITE_HEADER.subtitle
                }
                savedSuiteSubtitle={savedSolutionsData?.systemsOps?.suiteSubtitle}
                closingCta={{
                  ...DEFAULT_SYSTEMS_CTA,
                  ...solutionsData.systemsOps.closingCta,
                }}
                savedClosingCta={savedSolutionsData?.systemsOps?.closingCta}
                onChangeSuiteHeader={(headline, subtitle) =>
                  solutionsData.systemsOps &&
                  onUpdateSolutionsData({
                    ...solutionsData,
                    systemsOps: {
                      ...solutionsData.systemsOps,
                      suiteHeadline: headline,
                      suiteSubtitle: subtitle,
                    },
                  })
                }
                onChangeClosingCta={(closingCta) =>
                  solutionsData.systemsOps &&
                  onUpdateSolutionsData({
                    ...solutionsData,
                    systemsOps: {
                      ...solutionsData.systemsOps,
                      closingCta,
                    },
                  })
                }
                onSave={() => onSaveSolutionsSlice("systemsOps")}
                saving={savingSectionKey === "systemsOps" || isSavingCms}
                onChange={(nextSystems) =>
                  onUpdateSolutionsData({
                    ...solutionsData,
                    systemsOps: {
                      ...solutionsData.systemsOps,
                      systems: nextSystems as NonNullable<
                        SolutionsGlobalData["systemsOps"]
                      >["systems"],
                    },
                  })
                }
              />
            ) : activePage.id === "page-careers" &&
              onCreateCareerRole &&
              onUpdateCareerRole &&
              onDeleteCareerRole ? (
              (() => {
                const openRolesEntry = editableSections.find(
                  (e) => e.section.id === "open-roles"
                );
                const bottomCtaEntry =
                  editableSections.find((e) => e.section.id === "open-application") ||
                  editableSections.find((e) => e.section.id === "culture");
                const savedRolesSec = savedActivePage?.sections.find(
                  (s) => s.id === "open-roles"
                );
                const savedBottomSec =
                  savedActivePage?.sections.find((s) => s.id === "open-application") ||
                  savedActivePage?.sections.find((s) => s.id === "culture");

                return (
                  <AdminCareersPageEditor
                    roles={careerRoles}
                    openRolesSection={openRolesEntry?.section}
                    savedOpenRolesSection={savedRolesSec}
                    bottomCtaSection={bottomCtaEntry?.section}
                    savedBottomCtaSection={savedBottomSec}
                    heroImageUrl={activePage.heroImageUrl}
                    savingSectionKey={savingSectionKey}
                    onUpdateOpenRolesSection={(field, value) => {
                      if (openRolesEntry) {
                        onUpdateSection(openRolesEntry.originalIndex, field, value);
                      }
                    }}
                    onUpdateBottomCtaSection={(field, value) => {
                      if (bottomCtaEntry) {
                        onUpdateSection(bottomCtaEntry.originalIndex, field, value);
                      }
                    }}
                    onSaveSection={(sectionId) => {
                      const found = editableSections.find(
                        (e) => e.section.id === sectionId
                      );
                      if (found) onSaveSection(sectionId, found.originalIndex);
                    }}
                    onPickBottomAvatar={() => {
                      if (bottomCtaEntry) {
                        setPickerCategory("headshots");
                        setPickerTarget({
                          type: "careers-bottom-avatar",
                          sectionIndex: bottomCtaEntry.originalIndex,
                        });
                      }
                    }}
                    onCreateRole={onCreateCareerRole}
                    onUpdateRole={onUpdateCareerRole}
                    onDeleteRole={onDeleteCareerRole}
                  />
                );
              })()
            ) : activePage.id === "page-contact" ||
              activePage.id === "page-support" ? (
              <ContactSupportLiveEditor
                pageId={activePage.id}
                sections={editableSections}
                savedSections={savedActivePage?.sections || []}
                onUpdateSection={onUpdateSection}
                onSaveSection={onSaveSection}
                savingSectionKey={savingSectionKey}
              />
            ) : (
            <div className="space-y-4">
              <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white border border-slate-200/85">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#008BF8]" />
                  <h2 className="text-sm font-bold text-[#0F1923]">
                    Page Sections ({editableSections.length})
                  </h2>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleCollapseAll(false)}
                    className="h-7.5 px-2.5 text-xs font-semibold rounded-md bg-[#F5F7FB] hover:bg-slate-200/70 text-slate-700 transition cursor-pointer"
                  >
                    Expand All
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCollapseAll(true)}
                    className="h-7.5 px-2.5 text-xs font-semibold rounded-md bg-[#F5F7FB] hover:bg-slate-200/70 text-slate-700 transition cursor-pointer"
                  >
                    Collapse All
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {editableSections.map(({ section, originalIndex }, displayIdx) => {
                  const isCollapsed = !!collapsedSections[section.id];
                  const sectionDirty = isSectionDirty(section.id, originalIndex);
                  const secMediaInfo = getLiveSpaceMedia(
                    activePage,
                    mediaAssets,
                    section,
                    originalIndex
                  );

                  return (
                    <section
                      key={section.id}
                      id={`cms-section-${section.id}`}
                      className={`rounded-xl bg-white border overflow-hidden transition-all scroll-mt-20 ${
                        sectionDirty
                          ? "border-amber-400 ring-2 ring-amber-400/20"
                          : "border-slate-200/85"
                      }`}
                    >
                      <div
                        className={`px-4 py-3 border-b flex items-center justify-between gap-3 ${
                          sectionDirty
                            ? "bg-amber-50/70 border-amber-200/80"
                            : "bg-[#F5F7FB]/70 border-slate-100"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          <button
                            type="button"
                            onClick={() => onToggleCollapseSection(section.id)}
                            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-white transition cursor-pointer"
                            title={isCollapsed ? "Expand section" : "Collapse section"}
                          >
                            {isCollapsed ? (
                              <ChevronRight className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>

                          <span className="text-[11px] font-semibold text-[#008BF8] px-2 py-0.5 rounded-md bg-[#008BF8]/10 shrink-0">
                            {displayIdx + 1}
                          </span>

                          <input
                            type="text"
                            value={section.name}
                            onChange={(e) =>
                              onUpdateSection(originalIndex, "name", e.target.value)
                            }
                            className={`text-sm font-bold text-[#0F1923] px-2 py-0.5 rounded-md border focus:bg-white focus:border-[#008BF8] focus:outline-hidden transition truncate ${
                              isSectionFieldDirty(section.id, originalIndex, "name")
                                ? "border-amber-400 bg-amber-50/60"
                                : "bg-transparent hover:bg-white border-transparent"
                            }`}
                          />

                          {secMediaInfo.hasLiveImages && (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[#008BF8]/10 text-[#008BF8] shrink-0"
                              title={secMediaInfo.label}
                            >
                              <ImageIcon className="w-3 h-3" />
                              <span className="hidden sm:inline">Has Live Images</span>
                            </span>
                          )}

                          {sectionDirty && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-100 text-amber-800 border border-amber-300 shrink-0">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              Edited · Unsaved
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {sectionDirty && (
                            <button
                              type="button"
                              onClick={() => onSaveSection(section.id, originalIndex)}
                              disabled={
                                savingSectionKey === `section-${section.id}` || isSavingCms
                              }
                              className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                            >
                              <Save className="w-3 h-3 shrink-0" />
                              <span>
                                {savingSectionKey === `section-${section.id}`
                                  ? "Saving..."
                                  : "Save Section"}
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onToggleCollapseSection(section.id)}
                            className="text-xs font-semibold text-slate-500 hover:text-[#0F1923] px-2 py-1 rounded-md hover:bg-white transition cursor-pointer shrink-0"
                          >
                            {isCollapsed ? "Expand" : "Collapse"}
                          </button>
                        </div>
                      </div>

                      {!isCollapsed && (
                        <div className="p-5 space-y-4">
                          {activePage.id === "page-home" &&
                          section.id === "how-we-execute" &&
                          homeExecutionEngine ? (
                            <HomeExecutionEngineEditor
                              data={homeExecutionEngine}
                              saved={savedHomeExecutionEngine}
                              onChange={onUpdateHomeExecutionEngine}
                              onOpenAvatarPicker={() => {
                                setPickerCategory("headshots");
                                setPickerTarget({ type: "execution-avatar" });
                              }}
                              onOpenStageImagePicker={(stageIndex) => {
                                setPickerCategory("brand_badges");
                                setPickerTarget({ type: "execution-stage", stageIndex });
                              }}
                            />
                          ) : activePage.id === "page-home" &&
                            section.id === "solutions" &&
                            homeSolutionsHub ? (
                            <HomeSolutionsHubEditor
                              data={homeSolutionsHub}
                              saved={savedHomeSolutionsHub}
                              onChange={onUpdateHomeSolutionsHub}
                            />
                          ) : activePage.id === "page-home" &&
                            section.id === "testimonials" ? (
                            <HomeTestimonialsEditor
                              stories={homeTestimonials}
                              savedStories={savedHomeTestimonials}
                              onChange={onUpdateHomeTestimonials}
                              onOpenLogoPicker={(storyIndex, companyName) => {
                                setPickerCategory("client_logos");
                                setPickerTarget({
                                  type: "testimonial-logo",
                                  storyIndex,
                                  companyName,
                                });
                              }}
                            />
                          ) : activePage.id === "page-home" &&
                            section.id === "storefront-launch" &&
                            homeStorefront ? (
                            <HomeStorefrontEditor
                              data={homeStorefront}
                              saved={savedHomeStorefront}
                              onChange={onUpdateHomeStorefront}
                              onOpenQuoteLogoPicker={() => {
                                setPickerCategory("all");
                                setPickerTarget({ type: "storefront-logo" });
                              }}
                            />
                          ) : (
                          <>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Section Category Tag / Eyebrow
                              </label>
                              <input
                                type="text"
                                value={section.eyebrow || ""}
                                onChange={(e) =>
                                  onUpdateSection(originalIndex, "eyebrow", e.target.value)
                                }
                                placeholder="Enter section eyebrow"
                                className={`w-full px-3.5 py-2 text-xs sm:text-sm rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition text-[#0F1923] ${fieldHighlightClass(
                                  isSectionFieldDirty(section.id, originalIndex, "eyebrow")
                                )}`}
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Section Headline
                              </label>
                              <input
                                type="text"
                                value={section.headline || ""}
                                onChange={(e) =>
                                  onUpdateSection(originalIndex, "headline", e.target.value)
                                }
                                placeholder="Enter section headline..."
                                className={`w-full px-3.5 py-2 text-xs sm:text-sm font-bold text-[#0F1923] rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition ${fieldHighlightClass(
                                  isSectionFieldDirty(section.id, originalIndex, "headline")
                                )}`}
                              />
                            </div>

                            <div className="md:col-span-2">
                              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Section Subtitle / Narrative
                              </label>
                              <textarea
                                rows={2}
                                value={section.subtitle || ""}
                                onChange={(e) =>
                                  onUpdateSection(originalIndex, "subtitle", e.target.value)
                                }
                                placeholder="Enter section descriptive text..."
                                className={`w-full px-3.5 py-2 text-xs sm:text-sm text-slate-700 rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden leading-relaxed transition ${fieldHighlightClass(
                                  isSectionFieldDirty(section.id, originalIndex, "subtitle")
                                )}`}
                              />
                            </div>

                            <div className="md:col-span-2">
                              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Detailed Body Copy (Optional)
                              </label>
                              <textarea
                                rows={2}
                                value={section.body || ""}
                                onChange={(e) =>
                                  onUpdateSection(originalIndex, "body", e.target.value)
                                }
                                placeholder="Detailed paragraph copy or supporting details..."
                                className={`w-full px-3.5 py-2 text-xs text-slate-600 rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden leading-relaxed transition ${fieldHighlightClass(
                                  isSectionFieldDirty(section.id, originalIndex, "body")
                                )}`}
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Section CTA Label (Optional)
                              </label>
                              <input
                                type="text"
                                value={section.ctaText || ""}
                                onChange={(e) =>
                                  onUpdateSection(originalIndex, "ctaText", e.target.value)
                                }
                                placeholder="Enter button label"
                                className={`w-full px-3.5 py-2 text-xs rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition text-[#0F1923] ${fieldHighlightClass(
                                  isSectionFieldDirty(section.id, originalIndex, "ctaText")
                                )}`}
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Section CTA Link (Optional)
                              </label>
                              <input
                                type="text"
                                value={section.ctaLink || ""}
                                onChange={(e) =>
                                  onUpdateSection(originalIndex, "ctaLink", e.target.value)
                                }
                                placeholder="Enter a page route or full URL"
                                className={`w-full px-3.5 py-2 text-xs font-mono rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition text-[#0F1923] ${fieldHighlightClass(
                                  isSectionFieldDirty(section.id, originalIndex, "ctaLink")
                                )}`}
                              />
                            </div>

                            {/* Clickable Section Single Image OR Clickable Logo Tiles */}
                            {secMediaInfo.hasLiveImages && (
                              <div className="md:col-span-2 space-y-3">
                                {secMediaInfo.hasSingleImage && (
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                      <label className="text-xs font-semibold text-slate-700">
                                        {secMediaInfo.slotTitle} (Live Site Image)
                                      </label>
                                      {secMediaInfo.defaultSrc &&
                                        secMediaInfo.currentSrc !== secMediaInfo.defaultSrc && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              onUpdateSection(
                                                originalIndex,
                                                "imageUrl",
                                                secMediaInfo.defaultSrc || ""
                                              )
                                            }
                                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#008BF8] cursor-pointer"
                                          >
                                            <RotateCcw className="w-3 h-3" />
                                            <span>Reset to default</span>
                                          </button>
                                        )}
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPickerCategory("all");
                                        setPickerTarget({
                                          type: "section-single",
                                          sectionIndex: originalIndex,
                                          sectionName: section.name,
                                        });
                                      }}
                                      className={`w-full p-3.5 rounded-xl border-2 border-dashed text-left transition cursor-pointer flex items-center gap-4 group ${
                                        isSectionFieldDirty(
                                          section.id,
                                          originalIndex,
                                          "imageUrl"
                                        )
                                          ? "border-amber-400 bg-amber-50/45"
                                          : "border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] hover:bg-[#008BF8]/4"
                                      }`}
                                    >
                                      <div className="w-18 h-18 rounded-xl border border-slate-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                                        {secMediaInfo.currentSrc ? (
                                          <>
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                              src={secMediaInfo.currentSrc}
                                              alt={secMediaInfo.slotTitle}
                                              className="w-full h-full object-contain p-1"
                                            />
                                          </>
                                        ) : (
                                          <ImageIcon className="w-6 h-6 text-slate-300" />
                                        )}
                                      </div>

                                      <div className="min-w-0 flex-1 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="text-xs sm:text-sm font-bold text-[#0F1923] group-hover:text-[#008BF8] transition">
                                            {secMediaInfo.currentSrc
                                              ? findAssetName(secMediaInfo.currentSrc)
                                              : `Choose ${secMediaInfo.slotTitle}`}
                                          </span>
                                          <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[#008BF8]">
                                            Pick from Media Vault
                                          </span>
                                        </div>
                                        <p className="text-[11px] font-mono text-slate-400 truncate">
                                          {secMediaInfo.currentSrc || "No image selected"}
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                          {secMediaInfo.label}
                                        </p>
                                      </div>
                                    </button>
                                  </div>
                                )}

                                {secMediaInfo.hasLogoCollection && (
                                  <div className="space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <label className="text-xs font-semibold text-slate-700">
                                        {secMediaInfo.logosTitle} (Click any logo to change from Media Vault)
                                      </label>
                                      {secMediaInfo.isLogosCustomized && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateSectionMetaKey(
                                              originalIndex,
                                              "logos",
                                              undefined
                                            )
                                          }
                                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#008BF8] cursor-pointer"
                                        >
                                          <RotateCcw className="w-3 h-3" />
                                          <span>Reset logos</span>
                                        </button>
                                      )}
                                    </div>

                                    <div
                                      className={`p-3.5 rounded-xl border-2 border-dashed space-y-2 ${
                                        isSectionFieldDirty(
                                          section.id,
                                          originalIndex,
                                          "meta"
                                        )
                                          ? "border-amber-400 bg-amber-50/45"
                                          : "border-slate-300 bg-[#F5F7FB]/70"
                                      }`}
                                    >
                                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
                                        {secMediaInfo.logos.map((logo, idx) => (
                                          <div
                                            key={`${logo.id}-${idx}`}
                                            className="relative group rounded-lg bg-white border border-slate-200/90 hover:border-[#008BF8] transition overflow-hidden"
                                          >
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setPickerCategory(
                                                  section.id === "trust" ||
                                                    section.id === "testimonials"
                                                    ? "client_logos"
                                                    : "all"
                                                );
                                                setPickerTarget({
                                                  type: "section-logo",
                                                  sectionIndex: originalIndex,
                                                  sectionName: section.name,
                                                  logoIndex: idx,
                                                  currentLogos: secMediaInfo.logos,
                                                });
                                              }}
                                              className="w-full p-2.5 text-left flex flex-col items-center gap-1.5 cursor-pointer"
                                              title="Click to replace logo from Media Vault"
                                            >
                                              <div className="h-10 w-full flex items-center justify-center bg-[#F5F7FB] rounded-md p-1.5">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                  src={logo.src}
                                                  alt={logo.alt || logo.name}
                                                  className="max-h-7 max-w-full object-contain"
                                                />
                                              </div>
                                              <span className="text-[11px] font-semibold text-[#0F1923] group-hover:text-[#008BF8] truncate w-full text-center">
                                                {logo.name}
                                              </span>
                                              <span className="text-[10px] text-[#008BF8] font-medium">
                                                Replace
                                              </span>
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() =>
                                                handleRemoveLogo(
                                                  originalIndex,
                                                  "logos",
                                                  secMediaInfo.logos,
                                                  idx
                                                )
                                              }
                                              className="absolute top-1.5 right-1.5 p-1 rounded-md bg-white/90 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200/70 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                                              title="Remove logo"
                                              aria-label={`Remove ${logo.name}`}
                                            >
                                              <X className="w-3 h-3" />
                                            </button>
                                          </div>
                                        ))}

                                        <button
                                          type="button"
                                          onClick={() => {
                                            setPickerCategory(
                                              section.id === "trust" ||
                                                section.id === "testimonials"
                                                ? "client_logos"
                                                : "all"
                                            );
                                            setPickerTarget({
                                              type: "section-logo",
                                              sectionIndex: originalIndex,
                                              sectionName: section.name,
                                              logoIndex: null,
                                              currentLogos: secMediaInfo.logos,
                                            });
                                          }}
                                          className="min-h-[92px] rounded-lg border-2 border-dashed border-slate-300 hover:border-[#008BF8] bg-white/70 hover:bg-[#008BF8]/5 flex flex-col items-center justify-center gap-1 text-slate-500 hover:text-[#008BF8] transition cursor-pointer p-2"
                                        >
                                          <Plus className="w-4 h-4" />
                                          <span className="text-[11px] font-semibold">
                                            Add Logo
                                          </span>
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Bullet Points */}
                          <div className="pt-3 border-t border-slate-100 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span>
                                  Key Deliverables &amp; Bullet Points (
                                  {section.bullets?.length || 0})
                                </span>
                              </label>
                              <button
                                type="button"
                                onClick={() => onAddBullet(originalIndex)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-[#008BF8]/10 text-[#008BF8] hover:bg-[#008BF8]/15 transition cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Add Bullet</span>
                              </button>
                            </div>

                            {section.bullets && section.bullets.length > 0 ? (
                              <div className="space-y-2">
                                {section.bullets.map((bullet, bIdx) => (
                                  <div key={bIdx} className="flex items-center gap-2">
                                    <span className="w-5 text-[11px] font-medium text-slate-400 text-center shrink-0">
                                      {bIdx + 1}.
                                    </span>
                                    <input
                                      type="text"
                                      value={bullet}
                                      onChange={(e) =>
                                        onUpdateBullet(originalIndex, bIdx, e.target.value)
                                      }
                                      className={`flex-1 px-3 py-1.5 text-xs text-slate-700 rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition ${fieldHighlightClass(
                                        isSectionFieldDirty(
                                          section.id,
                                          originalIndex,
                                          "bullets"
                                        )
                                      )}`}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => onDeleteBullet(originalIndex, bIdx)}
                                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition cursor-pointer shrink-0"
                                      title="Delete bullet"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-400 italic">
                                No bullet points added for this section.
                              </p>
                            )}
                          </div>

                          {/* Feature Cards */}
                          <div className="pt-3 border-t border-slate-100 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                                <LayoutGrid className="w-3.5 h-3.5 text-[#008BF8]" />
                                <span>
                                  Interactive Cards &amp; Metric Blocks (
                                  {section.cards?.length || 0})
                                </span>
                              </label>
                              <button
                                type="button"
                                onClick={() => onAddCard(originalIndex)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-[#008BF8]/10 text-[#008BF8] hover:bg-[#008BF8]/15 transition cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Add Card Block</span>
                              </button>
                            </div>

                            {section.cards && section.cards.length > 0 ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                                {section.cards.map((card, cIdx) => (
                                  <div
                                    key={card.id || cIdx}
                                    className={`p-3 rounded-lg border space-y-2 ${
                                      isSectionFieldDirty(section.id, originalIndex, "cards")
                                        ? "bg-amber-50/40 border-amber-300"
                                        : "bg-[#F5F7FB]/70 border-slate-200/80"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <input
                                        type="text"
                                        value={card.tag || ""}
                                        onChange={(e) =>
                                          onUpdateCard(
                                            originalIndex,
                                            cIdx,
                                            "tag",
                                            e.target.value
                                          )
                                        }
                                        placeholder="Tag / Category"
                                        className="text-[10px] font-mono font-bold text-[#008BF8] bg-transparent border-b border-transparent focus:border-[#008BF8] focus:bg-white px-1 rounded focus:outline-hidden max-w-[120px]"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => onDeleteCard(originalIndex, cIdx)}
                                        className="text-slate-400 hover:text-rose-500 transition cursor-pointer p-0.5"
                                        title="Delete card"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    <input
                                      type="text"
                                      value={card.title}
                                      onChange={(e) =>
                                        onUpdateCard(
                                          originalIndex,
                                          cIdx,
                                          "title",
                                          e.target.value
                                        )
                                      }
                                      placeholder="Card Title"
                                      className="w-full text-xs font-bold text-[#0F1923] bg-white px-2.5 py-1.5 rounded-md border border-slate-200 focus:border-[#008BF8] focus:outline-hidden"
                                    />

                                    <input
                                      type="text"
                                      value={card.metric || ""}
                                      onChange={(e) =>
                                        onUpdateCard(
                                          originalIndex,
                                          cIdx,
                                          "metric",
                                          e.target.value
                                        )
                                      }
                                      placeholder="Enter key metric"
                                      className="w-full text-[11px] font-mono font-semibold text-emerald-600 bg-white px-2.5 py-1.5 rounded-md border border-slate-200 focus:border-[#008BF8] focus:outline-hidden"
                                    />

                                    <textarea
                                      rows={2}
                                      value={card.description}
                                      onChange={(e) =>
                                        onUpdateCard(
                                          originalIndex,
                                          cIdx,
                                          "description",
                                          e.target.value
                                        )
                                      }
                                      placeholder="Description..."
                                      className="w-full text-[11px] text-slate-600 bg-white px-2.5 py-1.5 rounded-md border border-slate-200 focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                                    />
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-400 italic">
                                No feature cards in this section.
                              </p>
                            )}
                          </div>
                          </>
                          )}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
              </div>
            </div>
            )}

            {activePage.id === "page-home" && finalCta && (
              <HomeFinalCtaEditor
                data={finalCta}
                saved={savedFinalCta}
                onChange={onUpdateFinalCta}
                onSave={onSaveFinalCta}
                saving={savingSectionKey === "final-cta" || isSavingCms}
              />
            )}
          </div>
        )}
      </div>

      {/* ── MEDIA VAULT PICKER DIALOG ── */}
      <dialog
        ref={pickerDialogRef}
        aria-labelledby="media-vault-picker-title"
        onClose={() => {
          if (pickerDialogRef.current) pickerDialogRef.current.returnValue = "";
          setPickerTarget(null);
          setPickerQuery("");
        }}
        className="sn-modal m-auto w-[calc(100%-2rem)] max-w-3xl rounded-2xl border border-slate-200 bg-white p-0 text-[#0F1923] shadow-2xl"
      >
        {pickerTarget && (
          <div className="flex flex-col max-h-[85vh]">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div>
                <h1
                  id="media-vault-picker-title"
                  className="text-base font-bold text-[#0F1923]"
                >
                  Select Image or Logo from Media Vault
                </h1>
                <p className="text-xs text-slate-500">
                  Target:{" "}
                  {pickerTarget.type === "hero-single"
                    ? `${activeTitle} · ${heroMediaInfo.slotTitle}`
                    : pickerTarget.type === "hero-logo"
                    ? `${activeTitle} · ${pickerTarget.title}`
                    : pickerTarget.type === "testimonial-logo"
                    ? `${activeTitle} · ${pickerTarget.companyName} Logo`
                    : pickerTarget.type === "execution-avatar"
                    ? `${activeTitle} · Execution Engine Author Avatar`
                    : pickerTarget.type === "execution-stage"
                    ? `${activeTitle} · Execution Stage 0${pickerTarget.stageIndex + 1} Visual`
                    : pickerTarget.type === "storefront-logo"
                    ? `${activeTitle} · Storefront Endorsement Logo`
                    : pickerTarget.type === "header-logo"
                    ? "Global Navbar · Brand Logo"
                    : pickerTarget.type === "footer-logo"
                    ? "Global Footer · White Brand Logo"
                    : pickerTarget.type === "footer-cloud-logo"
                    ? `Global Footer · Cloud Partner Logo #${pickerTarget.index + 1}`
                    : pickerTarget.type === "about-founder"
                    ? "About Us · Founder Portrait"
                    : pickerTarget.type === "about-team-member"
                    ? `About Us · ${pickerTarget.memberName} Portrait`
                    : pickerTarget.type === "about-client-logo"
                    ? "About Us · Client Logo Wall"
                    : pickerTarget.type === "about-philosophy-avatar"
                    ? "About Us · Philosophy Author Avatar"
                    : pickerTarget.type === "storefront-row1-logo"
                    ? "Storefront · Ecosystem Marquee Row 1"
                    : pickerTarget.type === "storefront-row2-logo"
                    ? "Storefront · Ecosystem Marquee Row 2"
                    : pickerTarget.type === "storefront-story-logo"
                    ? `Storefront · ${pickerTarget.companyName} Logo`
                    : pickerTarget.type === "storefront-phase-visual"
                    ? `Storefront · ${pickerTarget.phaseTitle} Visual`
                    : pickerTarget.type === "partner-dossier-logo"
                    ? `Partners · ${pickerTarget.partnerName} Logo`
                    : pickerTarget.type === "careers-bottom-avatar"
                    ? "Careers · Open Application Author Avatar"
                    : `${activeTitle} · ${pickerTarget.sectionName}`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    pickerDialogRef.current?.close();
                    setPickerTarget(null);
                    onNavigateToMediaVault();
                  }}
                  className="text-xs font-semibold text-[#008BF8] hover:underline cursor-pointer"
                >
                  Manage Vault →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pickerDialogRef.current?.close();
                    setPickerTarget(null);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F1923] hover:bg-[#F5F7FB] cursor-pointer"
                  aria-label="Close Media Vault picker"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 border-b border-slate-100 space-y-3 bg-[#F5F7FB]/50">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Search assets by name, path, or tag..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-xs focus:border-[#008BF8] focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "client_logos", label: "Client Logos" },
                    { id: "cloud_partners", label: "Cloud Partners" },
                    { id: "strategic_alliances", label: "Alliances" },
                    { id: "headshots", label: "Portraits" },
                    { id: "event_media", label: "Events" },
                    { id: "brand_badges", label: "Badges" },
                  ] as { id: MediaCategory | "all"; label: string }[]
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setPickerCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                      pickerCategory === cat.id
                        ? "bg-[#0F1923] text-white"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {filteredVaultAssets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => handleSelectAssetFromVault(asset)}
                  className="text-left p-3 rounded-xl border border-slate-200/85 hover:border-[#008BF8] hover:bg-[#F5F7FB]/60 transition cursor-pointer flex flex-col gap-2"
                >
                  <div className="h-20 w-full rounded-lg bg-[#F5F7FB] border border-slate-100 flex items-center justify-center p-2 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.src}
                      alt={asset.alt}
                      className="max-h-16 max-w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0F1923] truncate">
                      {asset.name}
                    </p>
                    <p className="text-[10.5px] font-mono text-slate-400 truncate">
                      {asset.src}
                    </p>
                  </div>
                </button>
              ))}
              {filteredVaultAssets.length === 0 && (
                <div className="col-span-full py-10 text-center text-xs text-slate-400">
                  No Media Vault assets match your filter.
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
