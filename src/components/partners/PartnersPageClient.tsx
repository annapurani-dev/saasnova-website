"use client";

import { useState, useEffect, Suspense, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Handshake,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
  Layers,
  FileCheck2,
  Cloud,
  Cpu,
  Building2,
  Users,
  Compass,
  Mic,
  Presentation,
  Network,
  Calendar,
  Mail,
  ExternalLink,
} from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import PartnersMobile from "@/components/mobile/PartnersMobile";
import { useSolutionHashNavigation } from "@/lib/scrollNavigation";
import PartnerDrawer from "@/components/partners/PartnerDrawer";
import AllianceEmbeddedDossier from "@/components/partners/AllianceEmbeddedDossier";
import type { PartnerDossier } from "@/components/partners/partnersData";
import type { WebsitePageContent } from "@/types/admin";
import { DEFAULT_PARTNERS_PAGE_COPY } from "@/lib/livePageDefaults";

const CALENDLY_URL =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws";

const CLOUD_HASH_IDS = [
  "cloud-hero",
  "cloud-nexus",
  "cloud-cta",
] as const;

const ALLIANCE_HASH_IDS = [
  "alliance-hero",
  "strategic-alliances-stage",
  "alliance-cta",
] as const;

const ALLIANCE_KEYS = ["saasify", "workspan", "pronix", "carahsoft"] as const;

// Authentic Hyperscaler SME Cards from Live Website
const HYPERSCALER_SME_CARDS = [
  {
    id: "aws",
    cloudParam: "AWS",
    name: "AWS Partner GTM",
    tag: "AMAZONIANS & SMEs",
    tagColor: "bg-amber-50 text-[#C87000] border-amber-200/80",
    borderTopColor: "border-t-[3px] border-t-[#FF9900]",
    logo: "/media/logos/cloud/aws.svg",
    briefDesc: "AWS Leaders & SMEs (L5+) and Partner-aligned Amazonians.",
    description:
      "AWS Leaders & SMEs (L5+) and Partner-aligned Amazonians. Register for speaking opportunities, co-sell enablement sessions, ISV advisory panels, and AWS ecosystem events.",
    bullets: [
      "GTM Speaking Opportunities",
      "Co-Sell Enablement Sessions",
      "ISV Advisory Panels",
      "Marketplace GTM Workshops",
    ],
    buttonText: "Register as AWS SME",
  },
  {
    id: "azure",
    cloudParam: "Azure",
    name: "Azure Partner GTM",
    tag: "MICROSOFT FIELD & SMEs",
    tagColor: "bg-blue-50 text-[#0055A0] border-blue-200/80",
    borderTopColor: "border-t-[3px] border-t-[#0078D4]",
    logo: "/media/logos/cloud/microsoft-azure.svg",
    briefDesc: "Microsoft field leaders and Azure enterprise SMEs.",
    description:
      "Microsoft field leaders and Azure SMEs. Register for co-sell enablement, ISV activation workshops, Marketplace GTM sessions, and Microsoft ecosystem networking events.",
    bullets: [
      "GTM Speaking Opportunities",
      "ISV Co-Sell Enablement",
      "Marketplace GTM Workshops",
      "Microsoft Ecosystem Events",
    ],
    buttonText: "Register as Azure SME",
  },
  {
    id: "gcp",
    cloudParam: "Google Cloud",
    name: "GCP Partner GTM",
    tag: "GOOGLE CLOUD FIELD",
    tagColor: "bg-emerald-50 text-[#1A5CB8] border-emerald-200/80",
    borderTopColor: "border-t-[3px] border-t-[#4285F4]",
    logo: "/media/logos/cloud/google-cloud.svg",
    briefDesc: "Google Cloud field leaders and Partner Advantage SMEs.",
    description:
      "Google Cloud field leaders and GCP SMEs. Register for Partner Advantage GTM sessions, ISV advisory events, co-sell workshops, and Google Cloud ecosystem networking.",
    bullets: [
      "GTM Speaking Opportunities",
      "ISV Co-Sell Enablement",
      "Co-Sell Workshops",
      "Google Cloud Ecosystem Events",
    ],
    buttonText: "Register as GCP SME",
  },
];

// Shared Engagement Tracks Common across All Clouds
const SHARED_ENGAGEMENT_TRACKS = [
  { icon: Mic, label: "GTM Speaking Opportunities" },
  { icon: Users, label: "Co-Sell Enablement Sessions" },
  { icon: Compass, label: "ISV Advisory Panels" },
  { icon: Presentation, label: "Marketplace GTM Workshops" },
];

const CLOUD_DOSSIER_KEYS = {
  AWS: "aws-gtm",
  Azure: "azure-gtm",
  "Google Cloud": "gcp-gtm",
} as const;

type CloudType = keyof typeof CLOUD_DOSSIER_KEYS;

const INVITATION_OPTIONS = [
  "GTM Speaking Opportunities",
  "ISV Advisory Panels",
  "Co-Sell Deal Desk & Enablement",
  "Marketplace Activation Workshops",
  "Ecosystem Networking Events",
];

// Authentic "Why Cloud Leaders Partner with SaaSNova" from Live Website
const WHY_PARTNER_BENEFITS = [
  {
    icon: Users,
    title: "Direct ISV Advisory Access",
    desc: "Connect directly with pre-vetted, high-growth B2B software founders actively scaling their cloud marketplace co-sell motions.",
  },
  {
    icon: Mic,
    title: "Executive Thought Leadership",
    desc: "Featured speaking spots on The Jen GTM Show, live LinkedIn Audio masterclasses, and executive roundtables with cloud leaders.",
  },
  {
    icon: Network,
    title: "Frictionless Co-Sell Velocity",
    desc: "Collaborate on qualified enterprise customer accounts to unlock ACE, Partner Center, and Partner Advantage pipeline credit.",
  },
];

const ALLIANCE_PILLARS = [
  {
    step: "01",
    title: "Turnkey Listing Automation",
    desc: "SaaSify's software engine integrates AWS & Azure billing APIs, customer webhook onboarding, and metering with zero custom engineering required from your team.",
  },
  {
    step: "02",
    title: "500+ Engineers on Demand",
    desc: "When enterprise cloud migration, legacy modernization, or custom multi-cloud microservices are required to close a deal, Pronix engineers execute the build.",
  },
  {
    step: "03",
    title: "Pre-Competed Federal Contracts",
    desc: "Carahsoft holds pre-negotiated government contract vehicles (NASA SEWP V, GSA Schedule 70, NASPO) allowing public sector agencies to buy software without multi-month procurement cycles.",
  },
];

const ALLIANCE_BADGES: Record<string, { badge: string; color: string; buttonText: string }> = {
  saasify: {
    badge: "3PI Partner · Listing Infrastructure",
    color: "bg-sky-50 text-[#008BF8] border-sky-200/80",
    buttonText: "View Joint Starter Bundle",
  },
  workspan: {
    badge: "3PI Partner · Co-Sell Automation",
    color: "bg-sky-50 text-[#008BF8] border-sky-200/80",
    buttonText: "View Co-Sell Sync Dossier",
  },
  pronix: {
    badge: "SI / GSI · Enterprise Deployment",
    color: "bg-pink-50 text-[#FA0F9C] border-pink-200/80",
    buttonText: "View SI Delivery Dossier",
  },
  carahsoft: {
    badge: "SI / GSI · Distribution & Public Sector",
    color: "bg-pink-50 text-[#FA0F9C] border-pink-200/80",
    buttonText: "View Gov Contracts Dossier",
  },
};

const ALLIANCE_MOTIONS = [
  {
    key: "saasify",
    tag: "LISTING ENGINE",
    title: "Listing & Metering",
    subtitle: "Turnkey billing APIs, meter webhooks, and automated listing infrastructure",
    partnerName: "SaaSify",
    logo: "/media/logos/alliances/saasify.png",
  },
  {
    key: "workspan",
    tag: "CO-SELL INTELLIGENCE",
    title: "Co-Sell Pipeline Sync",
    subtitle: "Real-time alignment across AWS ACE, Microsoft Partner Center, and CRM deal desks",
    partnerName: "WorkSpan",
    logo: "/media/logos/alliances/workspan.svg",
  },
  {
    key: "pronix",
    tag: "SYSTEMS INTEGRATION",
    title: "Enterprise Cloud Engineering",
    subtitle: "500+ specialized cloud architects on demand for enterprise workload migration",
    partnerName: "Pronix",
    logo: "/media/logos/alliances/pronix.png",
  },
  {
    key: "carahsoft",
    tag: "PUBLIC SECTOR DISTRIBUTION",
    title: "Federal & SLED Contracts",
    subtitle: "Pre-competed government procurement vehicles including NASA SEWP V & GSA Schedule 70",
    partnerName: "Carahsoft",
    logo: "/media/logos/alliances/carahsoft.svg",
  },
];

interface PartnersPageClientProps {
  pageContent?: WebsitePageContent | null;
  dossiers: PartnerDossier[];
  pageCopy?: Partial<typeof DEFAULT_PARTNERS_PAGE_COPY>;
}

function PartnersContent({ pageContent, dossiers, pageCopy }: PartnersPageClientProps) {
  const copy = {
    ...DEFAULT_PARTNERS_PAGE_COPY,
    ...pageCopy,
    cloudCta: {
      ...DEFAULT_PARTNERS_PAGE_COPY.cloudCta,
      ...pageCopy?.cloudCta,
    },
    allianceCta: {
      ...DEFAULT_PARTNERS_PAGE_COPY.allianceCta,
      ...pageCopy?.allianceCta,
    },
    cloudWhyBenefits:
      pageCopy?.cloudWhyBenefits && pageCopy.cloudWhyBenefits.length > 0
        ? pageCopy.cloudWhyBenefits
        : DEFAULT_PARTNERS_PAGE_COPY.cloudWhyBenefits,
  };
  const registry = Object.fromEntries(dossiers.map((d) => [d.id, d])) as Record<
    string,
    PartnerDossier
  >;
  const resolvedHyperscalerCards = HYPERSCALER_SME_CARDS.map((card) => {
    const dossierKey = CLOUD_DOSSIER_KEYS[card.cloudParam as CloudType];
    const dossier = registry[dossierKey];
    return {
      ...card,
      logo: dossier?.logo || card.logo,
      name: dossier?.name || card.name,
      tag: dossier?.badge || card.tag,
      briefDesc: dossier?.summary || card.briefDesc,
    };
  });
  const resolvedAllianceMotions = ALLIANCE_MOTIONS.map((motion) => {
    const dossier = registry[motion.key];
    return {
      ...motion,
      logo: dossier?.logo || motion.logo,
      partnerName: dossier?.name || motion.partnerName,
      subtitle: dossier?.summary || motion.subtitle,
    };
  });
  const searchParams = useSearchParams();
  const rawView = searchParams.get("view");
  const isAllianceView = rawView === "strategic-alliances";

  const [selectedPartner, setSelectedPartner] = useState<PartnerDossier | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Active Hyperscaler Cloud Selection
  const [selectedCloud, setSelectedCloud] = useState<CloudType>("AWS");
  const selectedDossier = registry[CLOUD_DOSSIER_KEYS[selectedCloud]];

  // Active Strategic Alliance Selection (Default Closed; Opens on Selection)
  const [selectedAllianceId, setSelectedAllianceId] = useState<string | null>(null);
  const activeAlliance = selectedAllianceId ? registry[selectedAllianceId] : null;

  // Hash navigation hook
  const handleSectionSelect = useCallback(() => { }, []);
  useSolutionHashNavigation(
    isAllianceView ? ALLIANCE_HASH_IDS : CLOUD_HASH_IDS,
    handleSectionSelect
  );

  // Check query param for drawer / alliance opening e.g. ?partner=saasify
  useEffect(() => {
    const partnerQuery = searchParams.get("partner");
    if (partnerQuery && registry[partnerQuery]) {
      if (isAllianceView && ALLIANCE_KEYS.includes(partnerQuery as (typeof ALLIANCE_KEYS)[number])) {
        setSelectedAllianceId(partnerQuery);
      } else {
        setSelectedPartner(registry[partnerQuery]);
        setDrawerOpen(true);
      }
    }
  }, [searchParams, isAllianceView, dossiers]);

  const cloudQuery = searchParams.get("cloud");
  useEffect(() => {
    const cloud = (Object.keys(CLOUD_DOSSIER_KEYS) as CloudType[]).find(
      (key) => CLOUD_DOSSIER_KEYS[key] === cloudQuery
    );
    if (cloud && !isAllianceView) setSelectedCloud(cloud);
  }, [cloudQuery, isAllianceView]);

  const partnerQuery = searchParams.get("partner");
  useEffect(() => {
    if (!isAllianceView || !partnerQuery) return;
    const timer = window.setTimeout(() => {
      const desktop = document.getElementById(`alliance-dossier-${partnerQuery}`);
      const target =
        desktop && desktop.getClientRects().length > 0
          ? desktop
          : document.getElementById("m-alliance-dossier");
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [partnerQuery, isAllianceView]);

  const handleOpenDrawer = (partner: PartnerDossier) => {
    setSelectedPartner(partner);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
  };

  const strategicAlliances = dossiers.filter((p) => p.category !== "cloud-gtm");

  return (
    <div className="relative text-slate-900 overflow-x-clip min-h-screen select-none">
      <PartnersMobile
        isAllianceView={isAllianceView}
        pageContent={pageContent}
        copy={copy}
        hyperscalerCards={resolvedHyperscalerCards}
        engagementTracks={SHARED_ENGAGEMENT_TRACKS}
        whyIcons={WHY_PARTNER_BENEFITS.map((b) => b.icon)}
        selectedCloud={selectedCloud}
        onSelectCloud={(cloud) => setSelectedCloud(cloud as CloudType)}
        onRegister={() => handleOpenDrawer(selectedDossier)}
        allianceMotions={resolvedAllianceMotions}
        selectedAllianceId={selectedAllianceId}
        onToggleAlliance={(key) => setSelectedAllianceId(selectedAllianceId === key ? null : key)}
        activeAlliance={activeAlliance}
      />
      <div className="hidden lg:block">
      {/* ════════════════════════════════════════════════════════════════════════
          VIEW 1: HYPERSCALER FIELD SMES (FOR AMAZONIANS, MICROSOFTIES & GOOGLERS)
          Rendered when view is "cloud-marketplaces" or default.
          Zero cross-bleed from alliances.
          ════════════════════════════════════════════════════════════════════════ */}
      {!isAllianceView ? (
        <div className="space-y-16 animate-in fade-in duration-200">
          {/* 1. CLOUD HERO STAGE */}
          <section
            id="cloud-hero"
            data-nav-title="Cloud Overview"
            data-nav-subtitle="For Amazonians, Microsofties & Googlers"
            className="hidden lg:flex relative px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-60px)] sm:min-h-[calc(100vh-62px)] lg:h-[calc(100vh-62px)] flex-col justify-center -mt-[60px] sm:-mt-[62px] pt-[86px] sm:pt-[96px] pb-10 sm:pb-12 overflow-hidden scroll-mt-28 lg:scroll-mt-32 select-none"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 w-[950px] lg:w-[1300px] h-[550px] bg-[radial-gradient(ellipse_at_center,rgba(0,139,248,0.18)_0%,rgba(186,230,253,0.25)_35%,rgba(0,139,248,0.06)_65%,transparent_80%)] blur-[90px]"
            />

            <ScrollReveal once={false} variant="up" className="relative z-10 mx-auto w-full max-w-6xl">
              <div className="relative mx-auto w-full">
                <div
                  style={{
                    background:
                      "linear-gradient(135deg, #BAE6FD 0%, #CEEAFE 30%, #E2F2FE 60%, #EDF6FE 85%, #F2F8FE 100%)",
                    boxShadow:
                      "0 35px 75px -15px rgba(15, 23, 42, 0.18), 0 18px 38px -10px rgba(0, 139, 248, 0.22), 0 4px 12px rgba(15, 23, 42, 0.06), inset 0 2px 1px rgba(255, 255, 255, 0.95), inset 0 -2px 3px rgba(0, 139, 248, 0.12)",
                  }}
                  className="relative overflow-hidden rounded-tl-[68px] sm:rounded-tl-[80px] rounded-br-[68px] sm:rounded-br-[80px] rounded-tr-[24px] rounded-bl-[24px] px-6 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-20 flex flex-col justify-center text-center space-y-4"
                >
                  <div className="pointer-events-none absolute -top-20 left-1/3 w-[500px] h-[260px] rounded-full bg-white/60 blur-[70px]" />
                  <div className="pointer-events-none absolute bottom-0 left-0 w-[460px] h-[300px] rounded-full bg-[#008BF8]/20 blur-[100px]" />

                  {/* Headline & Intro Alone */}
                  <div className="relative z-10 space-y-4 text-center max-w-3xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-sky-300/80 text-xs font-mono font-bold uppercase tracking-wider text-slate-800 shadow-sm backdrop-blur-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
                      <Cloud className="w-3.5 h-3.5 text-[#008BF8]" />
                      <span>{pageContent?.heroEyebrow || "Cloud GTM Partners"}</span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black tracking-tight text-slate-900 leading-[1.12]">
                      {pageContent?.heroTitle ||
                        "Partner with SaaSNova on AWS Marketplace GTM."}
                    </h1>

                    <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-normal max-w-2xl mx-auto">
                      {pageContent?.heroSubtitle ||
                        "We work alongside AWS and technology partners to help ISVs list, co-sell and close through AWS Marketplace."}
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* ── Precision Horizon Gradient Line Connecting to Tracks ── */}
            <div className="absolute inset-x-0 bottom-0 h-[1.5px] pointer-events-none z-30" aria-hidden="true">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FA0F9C]/50 via-[#008BF8]/60 to-transparent opacity-90" />
            </div>
          </section>

          {/* 2. CLOUD PARTNER GTM TRACKS & WHY PARTNER HUB */}
          <section
            id="cloud-nexus"
            data-nav-title="Co-Sell Nexus"
            data-nav-subtitle="Clouds ➔ Advantages ➔ CTA"
            className="relative px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20 max-w-7xl mx-auto space-y-6 scroll-mt-24 lg:scroll-mt-28"
          >
            <ScrollReveal once={false} variant="up" className="space-y-6">
              {/* Authentic Section Header */}
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {copy.cloudTracksHeadline}
                </h2>
                <p className="mt-1 text-[14px] text-slate-600 font-normal max-w-3xl leading-relaxed">
                  {copy.cloudTracksSubtitle}
                </p>
              </div>

              {/* ══════════════════════════════════════════════════════════════════
                  HORIZONTAL FLOW: (LEFT: 3 PILLS ➔ PATH ➔ RIGHT: CLEAN BOX)
                  ══════════════════════════════════════════════════════════════════ */}
              <div className="flex flex-col lg:flex-row items-stretch gap-4 lg:gap-0">

                {/* LEFT: 3 CLOUDS AS SLEEK PILLS (CHOOSING CLOUD PLATFORM) */}
                <div className="w-full lg:w-[38%] flex flex-col justify-center gap-4 py-2">
                  {resolvedHyperscalerCards.map((card) => {
                    const isSelected = selectedCloud === card.cloudParam;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setSelectedCloud(card.cloudParam as CloudType)}
                        className={`w-full rounded-3xl lg:rounded-full transition-all px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3.5 text-left cursor-pointer group ${
                          isSelected
                            ? "border border-[#008BF8] ring-2 ring-[#008BF8]/25 shadow-[0_4px_18px_rgba(0,139,248,0.16),0_2px_0_#cbd5e1] bg-gradient-to-r from-sky-50/80 via-white to-pink-50/30"
                            : "bg-white border border-slate-200/90 hover:border-slate-300 shadow-[0_2px_0_#e2e8f0,0_4px_10px_rgba(15,23,42,0.03)]"
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-11 h-11 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                            <Image
                              src={card.logo}
                              alt={card.name}
                              width={44}
                              height={44}
                              className="max-h-9 max-w-9 sm:max-h-10 sm:max-w-10 object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 lg:flex-nowrap">
                              <span className="text-[13.5px] font-bold text-slate-900">
                                {card.name}
                              </span>
                              <span
                                className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${card.tagColor} shrink-0`}
                              >
                                {card.tag}
                              </span>
                            </div>
                            <p className="text-[11.5px] text-slate-500 leading-snug mt-0.5">
                              {card.briefDesc}
                            </p>
                          </div>
                        </div>

                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all ${
                            isSelected
                              ? "bg-gradient-to-r from-[#FA0F9C] to-[#008BF8] text-white shadow-xs"
                              : "border-2 border-slate-200 group-hover:border-slate-300"
                          }`}
                        >
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* CONNECTOR PATH: FROM ALL 3 PILLS INTO NEXT BOX (BRAND GRADIENT) */}
                <div className="hidden lg:flex w-[5%] flex-col items-center justify-center relative select-none pointer-events-none self-center">
                  <svg viewBox="0 0 50 160" className="w-full h-44 overflow-visible" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="brandPillPathGrad" gradientUnits="userSpaceOnUse" x1="2" y1="0" x2="44" y2="0">
                        <stop offset="0%" stopColor="#008BF8" />
                        <stop offset="100%" stopColor="#FA0F9C" />
                      </linearGradient>
                      <marker id="arrowPillPath" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#FA0F9C" />
                      </marker>
                    </defs>
                    {/* Origin connection dots for all 3 pills */}
                    <circle cx="2" cy="24" r="3.5" fill="#008BF8" />
                    <circle cx="2" cy="80" r="3.5" fill="#008BF8" />
                    <circle cx="2" cy="136" r="3.5" fill="#008BF8" />
                    {/* 3 Converging dashed paths in brand gradient */}
                    {/* 1. Top pill path */}
                    <path d="M 2 24 C 28 24, 28 80, 44 80" fill="none" stroke="url(#brandPillPathGrad)" strokeWidth="2.5" strokeDasharray="4 4" />
                    {/* 2. CENTER PILL PATH (Guaranteed bounding box + userSpaceOnUse) */}
                    <path d="M 2 80 C 16 80.2, 30 79.8, 44 80" fill="none" stroke="url(#brandPillPathGrad)" strokeWidth="2.5" strokeDasharray="4 4" markerEnd="url(#arrowPillPath)" />
                    {/* 3. Bottom pill path */}
                    <path d="M 2 136 C 28 136, 28 80, 44 80" fill="none" stroke="url(#brandPillPathGrad)" strokeWidth="2.5" strokeDasharray="4 4" />
                    {/* Target destination point */}
                    <circle cx="44" cy="80" r="4" fill="#FA0F9C" />
                  </svg>
                </div>

                {/* Mobile Divider Arrow */}
                <div className="lg:hidden flex items-center justify-center py-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-r from-sky-50 to-pink-50 border border-sky-200 text-[#008BF8] flex items-center justify-center shadow-xs">
                    <ArrowRight className="w-3.5 h-3.5 rotate-90" />
                  </div>
                </div>

                {/* RIGHT: NEXT BOX (SOLID WHITE, BRAND ACCENT, TACTILE 3D DEPTH) */}
                <div className="w-full lg:w-[57%] flex flex-col">
                  <div className="relative overflow-hidden h-full rounded-3xl bg-white border border-slate-200/90 shadow-[0_1px_0_#e2e8f0,0_2px_0_#d5dee9,0_16px_40px_-8px_rgba(15,23,42,0.08)] p-6 sm:p-7 flex flex-col justify-between space-y-6">
                    {/* Subtle Brand Horizon Rim */}
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#008BF8]/70 via-[#FA0F9C]/70 to-transparent" />

                    {/* TOP: WHAT FIELD LEADERS & SMES UNLOCK */}
                    <div className="space-y-3.5">
                      <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                        {copy.cloudUnlockHeading}
                      </h3>

                      {/* 4 Authentic Engagement Opportunities */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        {SHARED_ENGAGEMENT_TRACKS.map((track, i) => {
                          const TrackIcon = track.icon;
                          return (
                            <div
                              key={i}
                              className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/80 hover:bg-sky-50/30 hover:border-sky-200/80 transition-colors shadow-2xs"
                            >
                              <div className="w-6 h-6 rounded-lg bg-white text-[#008BF8] border border-slate-200/60 flex items-center justify-center shrink-0 shadow-2xs">
                                <TrackIcon className="w-3.5 h-3.5" />
                              </div>
                              <span className="text-[11.5px] font-semibold text-slate-800 leading-snug">
                                {track.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* MIDDLE: WHY CLOUD LEADERS PARTNER (3 CLEAN COLUMNS) */}
                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          {copy.cloudWhyHeading}
                        </h4>
                        <p className="text-xs text-slate-500 font-normal">
                          {copy.cloudWhySubtitle}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {copy.cloudWhyBenefits.map((b, i) => {
                          const Icon = WHY_PARTNER_BENEFITS[i]?.icon || Users;
                          return (
                            <div
                              key={i}
                              className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80 shadow-2xs space-y-1.5 hover:border-slate-300 transition-all"
                            >
                              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-sky-100 to-pink-100 text-[#008BF8] border border-sky-200/50 flex items-center justify-center shadow-2xs">
                                <Icon className="w-4 h-4" />
                              </div>
                              <h5 className="text-[13px] font-bold text-slate-900 leading-snug">
                                {b.title}
                              </h5>
                              <p className="text-[11.5px] text-slate-600 leading-relaxed font-normal">
                                {b.desc}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* BOTTOM: ACTION BUTTON (OPENS SIDE DOSSIER DRAWER) */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => handleOpenDrawer(selectedDossier)}
                        className="w-full sm:w-[240px] h-[48px] rounded-xl font-extrabold text-xs sm:text-[13px] text-white bg-[#FA0F9C] hover:bg-[#E60085] shadow-[0_1px_0_#9d006c,0_3px_0_#85005b,0_10px_25px_rgba(250,15,156,0.38)] active:translate-y-0.5 transition-all flex items-center justify-center cursor-pointer shrink-0 select-none"
                      >
                        <span className="truncate">
                          Register as {selectedCloud === "Google Cloud" ? "GCP" : selectedCloud} SME
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </ScrollReveal>
          </section>

          {/* 3. CLOSING CALL TO ACTION (MATCHING SITE-WIDE CTA ARCHITECTURE: bg-[#F0F7FF]) */}
          <section
            id="cloud-cta"
            data-nav-title="Strategy Session"
            data-nav-subtitle="Book Discovery Call"
            className="relative w-full bg-[#F0F7FF] border-t-2 border-sky-200/90 overflow-hidden scroll-mt-24 lg:scroll-mt-28"
          >
            {/* Prismatic Top Highlight Line */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-transparent via-[#008BF8]/80 via-[#FA0F9C]/80 to-transparent" />

            {/* Ambient Soft Lighting */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[280px] bg-gradient-to-b from-[#008BF8]/[0.1] via-[#FA0F9C]/[0.05] to-transparent blur-3xl -z-10"
            />

            {/* Compact Full-Width Container */}
            <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14 text-center">
              <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-black tracking-tight text-slate-900 leading-tight max-w-2xl mx-auto mb-3">
                {copy.cloudCta.headline}
              </h2>

              <p className="text-sm sm:text-base lg:text-[16.5px] text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto mb-7">
                {copy.cloudCta.subtitle}
              </p>

              {/* Hero-Matched Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md mx-auto mb-5 sm:mb-6">
                <Link
                  href={copy.cloudCta.primaryCtaLink}
                  className="group inline-flex items-center justify-center gap-2 rounded-full px-6 h-[48px] sm:h-[50px] text-sm sm:text-[15px] font-extrabold text-white whitespace-nowrap cursor-pointer bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_8px_26px_rgba(250,15,156,0.45)] hover:-translate-y-0.5 active:scale-[0.98] transition-all w-full sm:w-auto"
                >
                  <Handshake className="h-4 w-4 shrink-0" />
                  <span>{copy.cloudCta.primaryCtaText}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href={copy.cloudCta.secondaryCtaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-[#008BF8]/30 bg-white hover:bg-slate-50 px-5 h-[48px] sm:h-[50px] text-sm sm:text-[15px] font-bold text-[#008BF8] whitespace-nowrap shadow-[0_2px_10px_rgba(0,139,248,0.08)] hover:shadow-[0_4px_16px_rgba(0,139,248,0.18)] hover:-translate-y-0.5 active:scale-[0.98] transition-all w-full sm:w-auto"
                >
                  <Calendar className="h-4 w-4 text-[#008BF8] shrink-0" />
                  <span>{copy.cloudCta.secondaryCtaText}</span>
                </Link>
              </div>

              {/* Direct Contact Details Line */}
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 text-xs sm:text-[13px] font-medium text-slate-500 pt-3 border-t border-sky-200/80 max-w-sm mx-auto">
                <Link
                  href={`mailto:${copy.cloudCta.email}`}
                  className="hover:text-[#008BF8] hover:underline transition-colors"
                >
                  {copy.cloudCta.email}
                </Link>
                <span className="text-slate-300">·</span>
                <Link
                  href={`tel:${copy.cloudCta.phone.replace(/[^+\d]/g, "")}`}
                  className="hover:text-[#008BF8] hover:underline transition-colors"
                >
                  {copy.cloudCta.phone}
                </Link>
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* ════════════════════════════════════════════════════════════════════════
            VIEW 2: STRATEGIC ALLIANCES ONLY (NO CROSS-BLEED)
            Rendered when view is "strategic-alliances".
           ════════════════════════════════════════════════════════════════════════ */
        <div className="space-y-16 animate-in fade-in duration-200">
          {/* 1. ALLIANCES HERO STAGE */}
          <section
            id="alliance-hero"
            data-nav-title="Alliances Overview"
            data-nav-subtitle="Tools & Delivery Network"
            className="hidden lg:flex relative px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-60px)] sm:min-h-[calc(100vh-62px)] lg:h-[calc(100vh-62px)] flex-col justify-center -mt-[60px] sm:-mt-[62px] pt-[86px] sm:pt-[96px] pb-10 sm:pb-12 overflow-hidden scroll-mt-28 lg:scroll-mt-32 select-none"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 w-[950px] lg:w-[1300px] h-[550px] bg-[radial-gradient(ellipse_at_center,rgba(0,139,248,0.18)_0%,rgba(186,230,253,0.25)_35%,rgba(250,15,156,0.06)_65%,transparent_80%)] blur-[90px]"
            />

            <ScrollReveal once={false} variant="up" className="relative z-10 mx-auto w-full max-w-6xl">
              <div className="relative mx-auto w-full">
                <div
                  style={{
                    background:
                      "linear-gradient(135deg, #BAE6FD 0%, #CEEAFE 30%, #E2F2FE 60%, #EDF6FE 85%, #F2F8FE 100%)",
                    boxShadow:
                      "0 35px 75px -15px rgba(15, 23, 42, 0.18), 0 18px 38px -10px rgba(0, 139, 248, 0.22), 0 4px 12px rgba(15, 23, 42, 0.06), inset 0 2px 1px rgba(255, 255, 255, 0.95), inset 0 -2px 3px rgba(0, 139, 248, 0.12)",
                  }}
                  className="relative overflow-hidden rounded-tl-[68px] sm:rounded-tl-[80px] rounded-br-[68px] sm:rounded-br-[80px] rounded-tr-[24px] rounded-bl-[24px] px-6 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-20 flex flex-col justify-center text-center space-y-4"
                >
                  <div className="pointer-events-none absolute -top-20 left-1/3 w-[500px] h-[260px] rounded-full bg-white/60 blur-[70px]" />
                  <div className="pointer-events-none absolute bottom-0 left-0 w-[460px] h-[300px] rounded-full bg-[#008BF8]/20 blur-[100px]" />

                  {/* Headline & Intro Alone */}
                  <div className="relative z-10 space-y-4 text-center max-w-3xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-sky-300/80 text-xs font-mono font-bold uppercase tracking-wider text-slate-800 shadow-sm backdrop-blur-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
                      <Layers className="w-3.5 h-3.5 text-[#008BF8]" />
                      <span>{copy.allianceHeroEyebrow}</span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight text-slate-900 leading-[1.12]">
                      {copy.allianceHeroTitle ===
                      DEFAULT_PARTNERS_PAGE_COPY.allianceHeroTitle ? (
                        <>
                          Integrated Software Tools,{" "}
                          <span className="text-gradient">Engineering &amp; Gov Contracts.</span>
                        </>
                      ) : (
                        copy.allianceHeroTitle
                      )}
                    </h1>

                    <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-normal max-w-2xl mx-auto">
                      {copy.allianceHeroSubtitle}
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* ── Precision Horizon Gradient Line Connecting to Alliances ── */}
            <div className="absolute inset-x-0 bottom-0 h-[2px] pointer-events-none z-30" aria-hidden="true">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FA0F9C]/50 via-[#008BF8]/60 to-transparent opacity-95" />
            </div>
          </section>

          {/* 2. STRATEGIC ALLIANCES & JOINT MOTIONS STAGE */}
          <section
            id="strategic-alliances-stage"
            data-nav-title="Strategic Alliances"
            data-nav-subtitle="Embedded Dossier"
            className="relative px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto scroll-mt-24 lg:scroll-mt-28 pt-8 sm:pt-10 pb-16 sm:pb-20"
          >
            <ScrollReveal once={false} variant="up" className="space-y-10 sm:space-y-12">
              
              {/* SECTION MASTHEAD: STRATEGIC ALLIANCES & JOINT MOTIONS */}
              <div className="text-center space-y-3 max-w-3xl mx-auto">
                <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-black tracking-tight text-slate-900 leading-tight">
                  {copy.allianceStageHeadline}
                </h2>
                <p className="text-sm sm:text-base lg:text-[16.5px] text-slate-600 leading-relaxed font-normal">
                  {copy.allianceStageSubtitle}
                </p>
              </div>

              {/* 4 UNIQUE KEYSTONE MOTION PLINTHS WITH PROMINENT FLOATING BRAND BUBBLE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 sm:gap-6 max-w-6xl mx-auto pt-6">
                {resolvedAllianceMotions.map((motion) => {
                  const isSelected = selectedAllianceId === motion.key;
                  return (
                    <button
                      key={motion.key}
                      type="button"
                      data-alliance-trigger={motion.key}
                      onClick={() => {
                        setSelectedAllianceId(
                          selectedAllianceId === motion.key ? null : motion.key
                        );
                      }}
                      className={`relative pt-9 sm:pt-10 pb-5 px-5 sm:px-5.5 rounded-tl-2xl rounded-br-2xl rounded-tr-xs rounded-bl-xs text-left transition-colors duration-150 cursor-pointer select-none group flex flex-col justify-between ${
                        isSelected
                          ? "bg-white border-2 border-[#008BF8] shadow-[0_12px_32px_rgba(0,139,248,0.16)] ring-4 ring-[#008BF8]/10"
                          : "bg-white/95 hover:bg-white border border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs"
                      }`}
                    >
                      {/* Top Floating Brand Logo (Direct Logo, High-Visibility Sizing, Zero Background / Square / Pill) */}
                      <div
                        className={`absolute -top-7 sm:-top-8 left-5 z-20 h-13 sm:h-14 flex items-center justify-center transition-all ${
                          isSelected ? "scale-110" : "group-hover:scale-105"
                        }`}
                      >
                        <Image
                          src={motion.logo}
                          alt={motion.partnerName}
                          width={180}
                          height={52}
                          className="h-10 sm:h-12 w-auto object-contain max-w-[150px] sm:max-w-[170px] drop-shadow-xs"
                        />
                      </div>

                      <div className="space-y-2 mt-1">
                        {/* Domain Tag Pill */}
                        <div>
                          <span
                            className={`text-[9.5px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                              isSelected
                                ? "bg-sky-50 text-[#008BF8] border-sky-200/80"
                                : "bg-slate-50 text-slate-500 border-slate-200/70"
                            }`}
                          >
                            {motion.tag}
                          </span>
                        </div>

                        {/* Punchy Title */}
                        <h3 className="text-base sm:text-[16px] font-black text-slate-900 tracking-tight leading-snug">
                          {motion.title}
                        </h3>

                        {/* Increased Font Size Subtitle */}
                        <p className="text-xs sm:text-[13px] text-slate-600 font-normal leading-relaxed">
                          {motion.subtitle}
                        </p>
                      </div>

                      {/* Active Downward Keystone Beacon Pointing Directly into Dossier */}
                      {isSelected && (
                        <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-x-7 border-x-transparent border-t-7 border-t-[#008BF8]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* EMPTY PROMPT WHEN NO ALLIANCE IS SELECTED */}
              <div
                id="alliances-empty-prompt"
                style={{ display: selectedAllianceId ? "none" : "block" }}
                className="text-center pt-3 pb-2 text-xs font-mono font-medium text-slate-400 select-none"
              >
                <span>Select an alliance above to explore verified deliverables, technical architecture, and joint GTM execution.</span>
              </div>

              {/* EMBEDDED ALLIANCE DOSSIERS CONTAINER (RENDERS ALL 4 IN DOM FOR SSR) */}
              <div
                id="embedded-dossiers-container"
                style={{ display: selectedAllianceId ? "block" : "none" }}
              >
                {ALLIANCE_KEYS.map((key) => {
                  const partner = registry[key];
                  if (!partner) return null;
                  const isCurrent = (selectedAllianceId || "saasify") === key;
                  return (
                    <div
                      key={key}
                      id={`alliance-dossier-${key}`}
                      data-alliance-dossier={key}
                      style={{ display: isCurrent ? "block" : "none" }}
                      className="pt-2 scroll-mt-28"
                    >
                      <AllianceEmbeddedDossier
                        partner={partner}
                        onClose={() => setSelectedAllianceId(null)}
                      />
                    </div>
                  );
                })}
              </div>

            </ScrollReveal>
          </section>

          {/* 4. ALLIANCES CLOSING CALL TO ACTION & PARTNERSHIP REGISTRATION */}
          <section
            id="alliance-cta"
            data-nav-title="Partner Application"
            data-nav-subtitle="Join Ecosystem"
            className="relative w-full bg-[#F0F7FF] border-t-2 border-sky-200/90 overflow-hidden py-14 sm:py-16 scroll-mt-24 lg:scroll-mt-28"
          >
            {/* Prismatic Top Highlight Line */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-transparent via-[#008BF8]/80 via-[#FA0F9C]/80 to-transparent" />

            {/* Ambient Soft Lighting */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[280px] bg-gradient-to-b from-[#008BF8]/[0.1] via-[#FA0F9C]/[0.05] to-transparent blur-3xl -z-10"
            />

            <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-center">
              
              {/* Clean Typography Masthead */}
              <div className="space-y-3 max-w-2xl mx-auto">
                <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-black tracking-tight text-slate-900 leading-tight">
                  {copy.allianceCta.headline}
                </h2>
                <p className="text-sm sm:text-base lg:text-[16.5px] text-slate-600 leading-relaxed font-normal">
                  {copy.allianceCta.subtitle}
                </p>
              </div>

              {/* Hero-Matched Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md mx-auto mb-5 sm:mb-6">
                <Link
                  href={copy.allianceCta.primaryCtaLink}
                  className="group inline-flex items-center justify-center gap-2 rounded-full px-6 h-[48px] sm:h-[50px] text-sm sm:text-[15px] font-extrabold text-white whitespace-nowrap cursor-pointer bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_8px_26px_rgba(250,15,156,0.45)] hover:-translate-y-0.5 active:scale-[0.98] transition-all w-full sm:w-auto"
                >
                  <Handshake className="h-4 w-4 shrink-0" />
                  <span>{copy.allianceCta.primaryCtaText}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href={copy.allianceCta.secondaryCtaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-[#008BF8]/30 bg-white hover:bg-slate-50 px-5 h-[48px] sm:h-[50px] text-sm sm:text-[15px] font-bold text-[#008BF8] whitespace-nowrap shadow-[0_2px_10px_rgba(0,139,248,0.08)] hover:shadow-[0_4px_16px_rgba(0,139,248,0.18)] hover:-translate-y-0.5 active:scale-[0.98] transition-all w-full sm:w-auto"
                >
                  <Calendar className="h-4 w-4 text-[#008BF8] shrink-0" />
                  <span>{copy.allianceCta.secondaryCtaText}</span>
                </Link>
              </div>

              {/* Direct Contact Details Line */}
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 text-xs sm:text-[13px] font-medium text-slate-500 pt-3 border-t border-sky-200/80 max-w-sm mx-auto">
                <Link
                  href={`mailto:${copy.allianceCta.email}`}
                  className="hover:text-[#008BF8] hover:underline transition-colors"
                >
                  {copy.allianceCta.email}
                </Link>
                <span className="text-slate-300">·</span>
                <Link
                  href={`tel:${copy.allianceCta.phone.replace(/[^+\d]/g, "")}`}
                  className="hover:text-[#008BF8] hover:underline transition-colors"
                >
                  {copy.allianceCta.phone}
                </Link>
              </div>

            </div>
          </section>
        </div>
      )}
      </div>

      {/* GLOBAL PARTNER DOSSIER FLYOUT DRAWER (FOR BOTH HYPERSCALERS & ALLIANCES) */}
      <PartnerDrawer
        partner={selectedPartner || registry["aws-gtm"]}
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
      />
    </div>
  );
}

export default function PartnersPageClient({
  pageContent,
  dossiers,
  pageCopy,
}: PartnersPageClientProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <PartnersContent pageContent={pageContent} dossiers={dossiers} pageCopy={pageCopy} />
    </Suspense>
  );
}
