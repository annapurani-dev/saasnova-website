"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import FractionalOperatorsMobile from "@/components/mobile/FractionalOperatorsMobile";
import SolutionSCurveFlow from "@/components/solutions/SolutionSCurveFlow";
import { scrollToSectionId, useSolutionHashNavigation } from "@/lib/scrollNavigation";
import type { WebsitePageContent } from "@/types/admin";
import {
  Briefcase,
  Users,
  Award,
  ArrowRight,
  ChevronRight,
  Calendar,
  Sparkles,
  TrendingUp,
  Target,
  Presentation,
  ShieldCheck,
  FileCheck2,
  Handshake,
  Mic,
  Network,
} from "lucide-react";

const CALENDLY =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws";

const FRACTIONAL_OPERATOR_VISUALS = [
  { src: "/images/solutions/fo-1.jpg", alt: "Embedded Fractional Operator Seat" },
  { src: "/images/solutions/fo-2.jpg", alt: "Rep-to-Rep Co-Sell Bridge" },
  { src: "/images/solutions/fo-3.jpg", alt: "Pipeline Growth & Deal Conversion" },
] as const;

const ROLE_TABS = ["pdmaas", "pmmaas", "palaas"] as const;
type RoleTab = (typeof ROLE_TABS)[number];

export interface ServiceItem {
  id: RoleTab;
  name: string;
  tag: string;
  duration: string;
  stageBadge: string;
  problemPrompt: string;
  resolutionText: string;
  solutionName: string;
  solutionDescription: string;
  row1Eyebrow?: string;
  row2Eyebrow?: string;
  briefingCtaText?: string;
  briefingCtaLink?: string;
  visuals?: { src: string; alt: string }[];
  iconName?: string;
  idealStageFit: {
    stage: string;
    description: string;
    bullets: string[];
  };
  executionScope: {
    headline: string;
    bullets: string[];
  };
  outputsDeliverables: {
    headline: string;
    bullets: string[];
  };
  impactOutcomes: {
    headline: string;
    metrics: { metric: string; label: string }[];
    bullets: string[];
  };
}

import {
  DEFAULT_FRACTIONAL_CTA,
  DEFAULT_FRACTIONAL_SUITE_HEADER,
  type ClosingCtaBlock,
} from "@/lib/livePageDefaults";

const OVERVIEW_HASH_IDS = ["operator-selection"] as const;

export default function FractionalOperatorsClient({
  services,
  pageContent,
  suiteHeadline,
  suiteSubtitle,
  closingCta,
}: {
  services: Record<RoleTab, ServiceItem>;
  pageContent?: WebsitePageContent | null;
  suiteHeadline?: string;
  suiteSubtitle?: string;
  closingCta?: ClosingCtaBlock;
}) {
  const [activeTab, setActiveTab] = useState<RoleTab | null>(null);
  const resolvedSuiteHeadline =
    suiteHeadline || DEFAULT_FRACTIONAL_SUITE_HEADER.headline;
  const resolvedSuiteSubtitle =
    suiteSubtitle || DEFAULT_FRACTIONAL_SUITE_HEADER.subtitle;
  const resolvedClosing = {
    ...DEFAULT_FRACTIONAL_CTA,
    ...closingCta,
  };

  useSolutionHashNavigation(ROLE_TABS, setActiveTab, "operator-selection");
  const ignoreSection = useCallback(() => {}, []);
  useSolutionHashNavigation(OVERVIEW_HASH_IDS, ignoreSection);

  const program = activeTab ? services[activeTab] : null;

  return (
    <div className="relative text-slate-900 overflow-x-clip min-h-screen select-none">
      {/* ── ATMOSPHERIC SITE BACKDROP ── */}
      <div className="absolute inset-0 bg-white -z-20" />
      <div className="absolute top-0 left-[10%] w-[500px] h-[500px] rounded-full bg-gradient-to-br from-[#008BF8]/15 via-[#008BF8]/5 to-transparent blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-10 right-[8%] w-[480px] h-[480px] rounded-full bg-gradient-to-bl from-[#008BF8]/12 via-[#008BF8]/4 to-transparent blur-[120px] pointer-events-none -z-10" />
      <div className="absolute inset-0 bg-grid-checks opacity-65 pointer-events-none -z-10" />

      {/* ════════════════════════════════════════════════════════════════════════
          1. HERO MASTHEAD (MATCHING PROGRAMS & PARTNERS)
         ════════════════════════════════════════════════════════════════════════ */}
      <FractionalOperatorsMobile
        services={services}
        pageContent={pageContent}
        suiteHeadline={resolvedSuiteHeadline}
        suiteSubtitle={resolvedSuiteSubtitle}
        closingCta={closingCta}
        activeTab={activeTab}
        onSelect={setActiveTab}
        onClear={() => setActiveTab(null)}
      />
      <div className="hidden lg:block">
      <section
        id="services-hero"
        data-nav-title="Services Overview"
        data-nav-subtitle="Embedded Operators"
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
              className="relative overflow-hidden rounded-tl-[68px] sm:rounded-tl-[80px] rounded-br-[68px] sm:rounded-br-[80px] rounded-tr-[24px] rounded-bl-[24px] px-6 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-20 flex flex-col justify-center text-center"
            >
              <div className="pointer-events-none absolute -top-20 left-1/3 w-[500px] h-[260px] rounded-full bg-white/60 blur-[70px]" />
              <div className="pointer-events-none absolute bottom-0 left-0 w-[460px] h-[300px] rounded-full bg-[#008BF8]/20 blur-[100px]" />

              <div className="relative z-10 space-y-5 max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-sky-300/80 text-xs font-mono font-bold uppercase tracking-wider text-slate-800 shadow-sm backdrop-blur-sm mx-auto">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
                  <Briefcase className="w-3.5 h-3.5 text-[#008BF8]" />
                  <span>
                    {pageContent?.heroEyebrow || "SaaSNova Embedded Services"}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-black tracking-tight text-slate-900 leading-[1.12]">
                  {!pageContent?.heroTitle ||
                  pageContent.heroTitle ===
                    "World-Class Alliance Leaders. Embedded in Your Slack." ? (
                    <>
                      World-Class Alliance Leaders.{" "}
                      <span className="text-gradient">Embedded in Your Slack.</span>
                    </>
                  ) : (
                    pageContent.heroTitle
                  )}
                </h1>

                <p className="text-base sm:text-[17px] text-slate-700 leading-relaxed font-normal max-w-2xl mx-auto">
                  {pageContent?.heroSubtitle ||
                    "Stop letting cloud pipeline stall due to internal bandwidth gaps. Embed dedicated Partner Development Managers, Partner Marketing Managers, and Alliance Leaders directly into your weekly GTM cadence."}
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        <div className="absolute inset-x-0 bottom-0 h-[1.5px] pointer-events-none z-30" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#008BF8]/60 to-transparent opacity-90" />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          2. DYNAMIC SERVICES SUITE (BLUE PALETTE · 3 MILESTONES · PINK BUTTON)
         ══════════════════════════════════════════════════════════════ */}
      <section
        id="operator-selection"
        data-nav-title="Services Suite"
        data-nav-subtitle="Pick by Role"
        className="relative px-4 sm:px-6 lg:px-8 pt-6 pb-16 sm:pb-20 max-w-7xl mx-auto space-y-8 scroll-mt-32 lg:scroll-mt-36"
      >
        <ScrollReveal once={false} variant="up" className="space-y-8">
          {/* Section Header: Fixed min-height to prevent jitter */}
          <div className="text-center max-w-3xl mx-auto space-y-2 min-h-[90px] sm:min-h-[105px] flex flex-col justify-center">
            <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-black text-slate-900 tracking-tight leading-tight">
              {program ? program.solutionName : resolvedSuiteHeadline}
            </h2>

            <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed max-w-2xl mx-auto">
              {program
                ? program.solutionDescription
                : resolvedSuiteSubtitle}
            </p>
          </div>

          {/* ── STATE 1: INITIAL STATE (3 HORIZONTAL CARDS) ── */}
          <div
            id="operators-overview"
            style={{ display: activeTab ? "none" : "grid" }}
            className="grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 pt-1"
          >
            {ROLE_TABS.map((tabKey) => {
              const item = services[tabKey];
              if (!item) return null;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-operator-trigger={tabKey}
                  onClick={() => setActiveTab(item.id)}
                  className="relative w-full text-left rounded-3xl p-5 sm:p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between gap-4 bg-slate-50/70 hover:bg-white border border-slate-200/90 hover:border-[#008BF8] shadow-[0_1px_0_#e2e8f0,0_2px_0_#d5dee9,0_8px_20px_-4px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_-6px_rgba(0,139,248,0.18)] hover:-translate-y-1 group"
                >
                  {/* Top Row: Tag only */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 group-hover:bg-sky-50 group-hover:text-[#008BF8] group-hover:border-sky-200/90 transition-colors">
                      {item.tag}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#008BF8] group-hover:translate-x-0.5 transition-all" />
                  </div>

                  {/* Problem Prompt */}
                  <div className="space-y-1.5 py-1">
                    <h3 className="text-base sm:text-[17px] font-bold text-slate-800 group-hover:text-slate-950 leading-snug transition-colors">
                      &ldquo;{item.problemPrompt}&rdquo;
                    </h3>
                    <p className="text-xs sm:text-[13px] font-semibold text-slate-500 group-hover:text-[#008BF8] transition-colors">
                      {item.resolutionText}
                    </p>
                  </div>

                  {/* Bottom CTA */}
                  <div className="pt-3 border-t border-slate-200/70 text-xs font-bold text-[#008BF8] flex items-center justify-between">
                    <span>Explore the Service</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* ── STATE 2: ACTIVE STATE (SPLIT LAYOUT: LEFT RAIL 4 COLS + RIGHT S-CURVE 8 COLS) ── */}
          <div
            id="operators-detail"
            style={{ display: activeTab ? "grid" : "none" }}
            className="grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start animate-in fade-in duration-300"
          >

            {/* ── LEFT COLUMN (4 COLS): VERTICAL CARDS (STICKY ON SCROLL) ── */}
            <div className="lg:col-span-4 lg:sticky lg:top-32 space-y-3.5 self-start">
              <div className="flex items-center justify-between pb-1 px-1">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                  Choose Challenge
                </div>
                <button
                  id="operators-view-all-btn"
                  type="button"
                  onClick={() => setActiveTab(null)}
                  className="text-[11px] font-bold text-slate-400 hover:text-[#008BF8] cursor-pointer transition-colors"
                >
                  View All &times;
                </button>
              </div>

              {ROLE_TABS.map((tabKey) => {
                const item = services[tabKey];
                if (!item) return null;
                const isSelected = (activeTab || "pdmaas") === tabKey;

                return (
                  <button
                    key={item.id}
                    type="button"
                    data-operator-tab={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`operators-tab-btn relative w-full text-left rounded-2xl p-4 sm:p-5 transition-all cursor-pointer flex flex-col justify-between gap-3 group ${
                      isSelected
                        ? "active-tab bg-white border-2 border-[#008BF8] ring-4 ring-sky-100/80 shadow-[0_8px_24px_rgba(0,139,248,0.14),0_2px_0_#38bdf8] -translate-y-0.5"
                        : "inactive-tab bg-slate-50/70 hover:bg-white border border-slate-200/90 hover:border-slate-300 shadow-[0_1px_0_#e2e8f0,0_2px_0_#d5dee9,0_4px_12px_-2px_rgba(15,23,42,0.03)] hover:-translate-y-0.5"
                    }`}
                  >
                    {/* Top Row: Radio Dot + Stage Tag */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`tab-radio flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 bg-white transition-colors ${
                            isSelected ? "border-[#008BF8]" : "border-slate-300"
                          }`}
                        >
                          {isSelected && (
                            <span className="radio-inner h-2 w-2 rounded-full bg-[#008BF8]" />
                          )}
                        </span>
                        <span
                          className={`tab-tag text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-0.5 rounded-full border transition-colors ${
                            isSelected
                              ? "bg-sky-50 text-[#008BF8] border-sky-200/90 font-bold"
                              : "bg-slate-100 text-slate-600 border-slate-200 font-semibold"
                          }`}
                        >
                          {item.tag}
                        </span>
                      </div>

                      {/* Right Indicator when active */}
                      {isSelected && (
                        <span className="tab-active-label text-xs font-bold text-[#008BF8] flex items-center gap-0.5">
                          <span>Active</span>
                          <ChevronRight className="w-4 h-4 text-[#008BF8]" />
                        </span>
                      )}
                    </div>

                    {/* Problem Prompt */}
                    <div className="space-y-1.5 pl-7">
                      <h3
                        className={`text-sm sm:text-[15px] font-bold leading-snug transition-colors ${
                          isSelected ? "text-slate-900" : "text-slate-700 group-hover:text-slate-950"
                        }`}
                      >
                        &ldquo;{item.problemPrompt}&rdquo;
                      </h3>
                      <p
                        className={`text-xs sm:text-[12.5px] font-semibold transition-colors ${
                          isSelected ? "text-[#008BF8]" : "text-slate-500"
                        }`}
                      >
                        {item.resolutionText}
                      </p>
                    </div>

                    {/* Arrow indicator */}
                    {isSelected && (
                      <div className="tab-arrow hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 w-3.5 h-6 items-center justify-center pointer-events-none z-20">
                        <div className="w-0 h-0 border-t-[7px] border-t-transparent border-b-[7px] border-b-transparent border-l-[8px] border-l-[#008BF8]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* ── RIGHT COLUMN (8 COLS): S-CURVE EXECUTION CANVASES (RENDER ALL 3 IN DOM) ── */}
            <div className="lg:col-span-8">
              {ROLE_TABS.map((tabKey) => {
                const prog = services[tabKey];
                if (!prog) return null;
                const isCurrent = (activeTab || "pdmaas") === tabKey;
                return (
                  <div
                    key={tabKey}
                    id={`operator-pane-${tabKey}`}
                    data-operator-pane={tabKey}
                    style={{ display: isCurrent ? "block" : "none" }}
                    className="relative py-1 sm:py-2 px-1 sm:px-4 space-y-7"
                  >

                    {/* S-Curve Flow with Studio-3D Nodes */}
                    <SolutionSCurveFlow
                      accent="blue"
                      row1Eyebrow={prog.row1Eyebrow || "Ideal Fit & Stage"}
                      row2Eyebrow={prog.row2Eyebrow || "What We Execute"}
                      visuals={
                        prog.visuals && prog.visuals.length === 3
                          ? (prog.visuals as unknown as typeof FRACTIONAL_OPERATOR_VISUALS)
                          : FRACTIONAL_OPERATOR_VISUALS
                      }
                      data={prog}
                    />

                    {/* ── BOTTOM ACTION BAR (PINK BUTTON AS REQUESTED) ── */}
                    <div className="pt-6 border-t border-slate-200/80 flex items-center justify-end">
                      <Link
                        href={prog.briefingCtaLink || CALENDLY}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2.5 px-6 h-[46px] rounded-full text-white font-extrabold text-sm sm:text-[14.5px] bg-gradient-to-r from-[#FA0F9C] to-[#E60085] hover:from-[#E60085] hover:to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32)] hover:shadow-[0_8px_24px_rgba(250,15,156,0.42)] hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                      >
                        <Calendar className="w-4 h-4 shrink-0" />
                        <span>{prog.briefingCtaText || `Book ${prog.name} Briefing`}</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </Link>
                    </div>

                  </div>
                );
              })}
            </div>

          </div>
        </ScrollReveal>
      </section>

      {/* ════════════════════════════════════════════════════════════════════════
          3. CLOSING CALL TO ACTION
         ════════════════════════════════════════════════════════════════════════ */}
      <section
        id="services-cta"
        data-nav-title="Strategy Session"
        data-nav-subtitle="Book Discovery Call"
        className="relative w-full bg-[#F0F7FF] border-t-2 border-sky-200/90 overflow-hidden mt-8 scroll-mt-24 lg:scroll-mt-28"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-transparent via-[#008BF8]/80 via-[#FA0F9C]/80 to-transparent" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[280px] bg-gradient-to-b from-[#008BF8]/[0.1] via-[#FA0F9C]/[0.05] to-transparent blur-3xl -z-10"
        />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-black tracking-tight text-slate-900 leading-tight max-w-2xl mx-auto mb-3">
            {resolvedClosing.headline}
          </h2>

          <p className="text-sm sm:text-base lg:text-[16.5px] text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto mb-7">
            {resolvedClosing.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md mx-auto mb-5 sm:mb-6">
            <Link
              href={
                closingCta?.primaryCtaLink ||
                (pageContent?.heroCtaLink && pageContent.heroCtaLink !== "/contact"
                  ? pageContent.heroCtaLink
                  : resolvedClosing.primaryCtaLink)
              }
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-2 rounded-full px-6 h-[48px] sm:h-[50px] text-sm sm:text-[15px] font-extrabold text-white whitespace-nowrap cursor-pointer bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_8px_26px_rgba(250,15,156,0.45)] hover:-translate-y-0.5 active:scale-[0.98] transition-all w-full sm:w-auto"
            >
              <Calendar className="h-4 w-4 shrink-0" />
              <span>{closingCta?.primaryCtaText || pageContent?.heroCtaText || resolvedClosing.primaryCtaText}</span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <Link
              href={closingCta?.secondaryCtaLink || pageContent?.heroSecondaryCtaLink || resolvedClosing.secondaryCtaLink}
              className="group inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-[#008BF8]/30 bg-white hover:bg-slate-50 px-5 h-[48px] sm:h-[50px] text-sm sm:text-[15px] font-bold text-[#008BF8] whitespace-nowrap shadow-[0_2px_10px_rgba(0,139,248,0.08)] hover:shadow-[0_4px_16px_rgba(0,139,248,0.18)] hover:-translate-y-0.5 active:scale-[0.98] transition-all w-full sm:w-auto"
            >
              <span>{closingCta?.secondaryCtaText || pageContent?.heroSecondaryCtaText || resolvedClosing.secondaryCtaText}</span>
              <ArrowRight className="h-4 w-4 text-[#008BF8] shrink-0" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 text-xs sm:text-[13px] font-medium text-slate-500 pt-3 border-t border-sky-200/80 max-w-sm mx-auto">
            <Link href={`mailto:${resolvedClosing.email}`} className="hover:text-[#008BF8] hover:underline transition-colors">
              {resolvedClosing.email}
            </Link>
            <span className="text-slate-300">·</span>
            <Link href={`tel:${resolvedClosing.phone.replace(/[^+\d]/g, "")}`} className="hover:text-[#008BF8] hover:underline transition-colors">
              {resolvedClosing.phone}
            </Link>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
