"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSolutionHashNavigation } from "@/lib/scrollNavigation";
import Link from "next/link";
import Image from "next/image";
import ScrollReveal from "@/components/ScrollReveal";
import StorefrontMobile from "@/components/mobile/StorefrontMobile";
import Studio3DVisual from "@/components/Studio3DVisual";
import ExecutiveTestimonials, { BrandStory } from "@/components/ExecutiveTestimonials";
import type { WebsitePageContent } from "@/types/admin";
import {
  Store,
  Layers,
  Users,
  Handshake,
  ArrowRight,
  ExternalLink,
  Lightbulb,
  Rocket,
  TrendingUp,
  Calendar,
  Sparkles,
  Award,
  Check,
  Lock,
  FileCheck2,
  ShieldCheck,
  Zap,
  Activity,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

const CALENDLY =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws";
const STOREFRONT_LIVE_URL = "https://solutions.storefront.saasnova.ai/";

interface StorefrontLogo {
  name: string;
  src: string;
}

/* ── 2-ROW OPPOSING MARQUEE (EXACT PILL SHAPE & HOMEPAGE SPEED: 0.75px/frame) ── */
function StorefrontEcosystemMarquee({
  row1Logos,
  row2Logos,
}: {
  row1Logos: StorefrontLogo[];
  row2Logos: StorefrontLogo[];
}) {
  const repeatedRow1 = [...row1Logos, ...row1Logos, ...row1Logos, ...row1Logos];
  const repeatedRow2 = [...row2Logos, ...row2Logos, ...row2Logos, ...row2Logos];
  const row1ItemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const row2ItemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const offset1Ref = useRef(0);
  const offset2Ref = useRef(0);
  const isHovered1Ref = useRef(false);
  const isHovered2Ref = useRef(false);

  useEffect(() => {
    if (!row1Logos.length && !row2Logos.length) return;
    let animationFrameId: number;
    const ITEM_WIDTH = 260;
    const LOOP_WIDTH_1 = row1Logos.length * ITEM_WIDTH;
    const LOOP_WIDTH_2 = row2Logos.length * ITEM_WIDTH;
    const BASE_SPEED = 0.75; // Exact matching speed from homepage ClientLogosSection.tsx

    const updateMarquee = () => {
      // Row 1: Moves Left
      if (LOOP_WIDTH_1 && !isHovered1Ref.current) {
        offset1Ref.current += BASE_SPEED;
        if (offset1Ref.current >= LOOP_WIDTH_1) {
          offset1Ref.current -= LOOP_WIDTH_1;
        }
      }

      row1ItemsRef.current.forEach((el, index) => {
        if (!el) return;
        const x = index * ITEM_WIDTH - offset1Ref.current;
        el.style.transform = `translate3d(${x}px, -50%, 0)`;
        el.style.opacity = "1";
      });

      // Row 2: Moves Right (Opposite Direction)
      if (LOOP_WIDTH_2 && !isHovered2Ref.current) {
        offset2Ref.current += BASE_SPEED;
        if (offset2Ref.current >= LOOP_WIDTH_2) {
          offset2Ref.current -= LOOP_WIDTH_2;
        }
      }

      row2ItemsRef.current.forEach((el, index) => {
        if (!el) return;
        const x = (index - row2Logos.length) * ITEM_WIDTH + offset2Ref.current;
        el.style.transform = `translate3d(${x}px, -50%, 0)`;
        el.style.opacity = "1";
      });

      animationFrameId = requestAnimationFrame(updateMarquee);
    };

    animationFrameId = requestAnimationFrame(updateMarquee);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [row1Logos.length, row2Logos.length]);

  return (
    <div className="space-y-4 max-w-7xl mx-auto w-full select-none">
      {/* ── Row 1 (Direct Logos, High-Visibility Sizing, Zero Background - Moves Left) ── */}
      <div
        className="relative flex items-center overflow-hidden py-2 sm:py-3 px-2"
        onMouseEnter={() => {
          isHovered1Ref.current = true;
        }}
        onMouseLeave={() => {
          isHovered1Ref.current = false;
        }}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 sm:w-28 bg-gradient-to-r from-[#F0F7FE]/90 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 sm:w-28 bg-gradient-to-l from-[#F0F7FE]/90 to-transparent" />

        <div className="relative h-16 sm:h-20 w-full overflow-hidden select-none">
          {repeatedRow1.map((client, idx) => (
            <div
              key={`row1-${client.name}-${idx}`}
              ref={(el) => {
                row1ItemsRef.current[idx] = el;
              }}
              style={{
                position: "absolute",
                top: "50%",
                left: 0,
                width: 230,
                willChange: "transform, opacity",
              }}
              className="flex items-center justify-center"
            >
              <div className="flex h-14 sm:h-16 w-[190px] sm:w-[220px] items-center justify-center transition-all hover:scale-110">
                <Image
                  src={client.src}
                  alt={client.name}
                  width={180}
                  height={48}
                  style={{ width: "auto", height: "auto" }}
                  className={`object-contain transition-transform ${
                    client.name === "Arctic Wolf"
                      ? "max-h-11 sm:max-h-13 scale-110"
                      : client.name === "Postman"
                      ? "max-h-8 sm:max-h-9"
                      : "max-h-9 sm:max-h-11 max-w-[90%]"
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Row 2 (Direct Logos, High-Visibility Sizing, Zero Background - Moves Right) ── */}
      <div
        className="relative flex items-center overflow-hidden py-2 sm:py-3 px-2"
        onMouseEnter={() => {
          isHovered2Ref.current = true;
        }}
        onMouseLeave={() => {
          isHovered2Ref.current = false;
        }}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 sm:w-28 bg-gradient-to-r from-[#F0F7FE]/90 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 sm:w-28 bg-gradient-to-l from-[#F0F7FE]/90 to-transparent" />

        <div className="relative h-16 sm:h-20 w-full overflow-hidden select-none">
          {repeatedRow2.map((client, idx) => (
            <div
              key={`row2-${client.name}-${idx}`}
              ref={(el) => {
                row2ItemsRef.current[idx] = el;
              }}
              style={{
                position: "absolute",
                top: "50%",
                left: 0,
                width: 230,
                willChange: "transform, opacity",
              }}
              className="flex items-center justify-center"
            >
              <div className="flex h-14 sm:h-16 w-[190px] sm:w-[220px] items-center justify-center transition-all hover:scale-110">
                <Image
                  src={client.src}
                  alt={client.name}
                  width={180}
                  height={48}
                  style={{ width: "auto", height: "auto" }}
                  className={`object-contain transition-transform ${
                    client.name === "Carahsoft"
                      ? "max-h-8 sm:max-h-9"
                      : client.name === "Contrast Security"
                      ? "max-h-8 sm:max-h-9"
                      : "max-h-9 sm:max-h-11 max-w-[90%]"
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import {
  DEFAULT_STOREFRONT_CTA,
  DEFAULT_STOREFRONT_JOURNEY_HEADLINE,
  DEFAULT_STOREFRONT_JOURNEY_PHASES,
  DEFAULT_STOREFRONT_JOURNEY_SUBTITLE,
  type ClosingCtaBlock,
  type StorefrontPhaseItem,
} from "@/lib/livePageDefaults";

export interface StorefrontClientProps {
  pageContent?: WebsitePageContent | null;
  ecosystemHeading?: string;
  ecosystemSubtitle?: string;
  row1Logos: StorefrontLogo[];
  row2Logos: StorefrontLogo[];
  journeyHeadline?: string;
  journeySubtitle?: string;
  journeyPhases?: StorefrontPhaseItem[];
  testimonialsHeading?: string;
  testimonialsSubheading?: string;
  stories: BrandStory[];
  closingCta?: ClosingCtaBlock;
}

const STOREFRONT_HASH_IDS = [
  "storefront-hero",
  "partner-ecosystem",
  "what-we-helped-build",
  "testimonials",
  "storefront-cta",
] as const;

export default function StorefrontClient({
  pageContent,
  ecosystemHeading,
  ecosystemSubtitle,
  row1Logos,
  row2Logos,
  journeyHeadline,
  journeySubtitle,
  journeyPhases,
  testimonialsHeading,
  testimonialsSubheading,
  stories,
  closingCta,
}: StorefrontClientProps) {
  const handleSectionSelect = useCallback(() => {}, []);
  useSolutionHashNavigation(STOREFRONT_HASH_IDS, handleSectionSelect);
  const ecosystemSection = pageContent?.sections?.find((s) => s.id === "ecosystem");
  const ctaSection = pageContent?.sections?.find(
    (s) => s.id === "closing-cta" || s.id === "architecture"
  );
  const heroTitle = pageContent?.heroTitle;
  const heroSubtitle = pageContent?.heroSubtitle;
  const heroEyebrow = pageContent?.heroEyebrow;
  const resolvedPhases =
    journeyPhases && journeyPhases.length > 0
      ? journeyPhases
      : DEFAULT_STOREFRONT_JOURNEY_PHASES;
  const resolvedClosing = {
    ...DEFAULT_STOREFRONT_CTA,
    ...closingCta,
  };
  return (
    <div className="relative text-slate-900 overflow-x-clip min-h-screen select-none">
      {/* ── ATMOSPHERIC GLOW SYSTEM (FLOWING WITH SITEBACKDROP - CALIBRATED VISIBILITY) ── */}
      <div className="pointer-events-none absolute top-0 left-[10%] w-[540px] h-[540px] rounded-full bg-gradient-to-br from-[#008BF8]/13 via-[#008BF8]/5 to-transparent blur-[100px] -z-10" />
      <div className="pointer-events-none absolute top-10 right-[8%] w-[500px] h-[500px] rounded-full bg-gradient-to-bl from-[#FA0F9C]/11 via-[#FA0F9C]/4 to-transparent blur-[100px] -z-10" />
      <div className="pointer-events-none absolute top-[40%] -left-[5%] w-[520px] h-[520px] rounded-full bg-gradient-to-tr from-[#008BF8]/12 via-[#008BF8]/4 to-transparent blur-[105px] -z-10" />
      <div className="pointer-events-none absolute top-[55%] -right-[5%] w-[520px] h-[520px] rounded-full bg-gradient-to-tl from-[#FA0F9C]/11 via-[#FA0F9C]/4 to-transparent blur-[105px] -z-10" />

      {/* ════════════════════════════════════════════════════════════════════════
          1. SIGNATURE HERO STAGE (EXACT MATCH TO PROGRAMS, SERVICES & OPS PAGES)
         ════════════════════════════════════════════════════════════════════════ */}
      <StorefrontMobile
        pageContent={pageContent}
        ecosystemHeading={ecosystemHeading}
        ecosystemSubtitle={ecosystemSubtitle}
        row1Logos={row1Logos}
        row2Logos={row2Logos}
        journeyHeadline={journeyHeadline}
        journeySubtitle={journeySubtitle}
        journeyPhases={journeyPhases}
        testimonialsHeading={testimonialsHeading}
        testimonialsSubheading={testimonialsSubheading}
        stories={stories}
        closingCta={closingCta}
      />
      <div className="hidden lg:block">
      <section
        id="storefront-hero"
        data-nav-title="Storefront Overview"
        data-nav-subtitle="AWS Launch Partner"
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
              {/* Specular Ambient Glows inside Stage */}
              <div className="pointer-events-none absolute -top-20 left-1/3 w-[500px] h-[260px] rounded-full bg-white/60 blur-[70px]" />
              <div className="pointer-events-none absolute bottom-0 left-0 w-[460px] h-[300px] rounded-full bg-[#008BF8]/20 blur-[100px]" />

              {/* Headline & High-Trust Narrative (Exact Typography & Palette) */}
              <div className="relative z-10 space-y-4 max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-sky-300/80 text-xs font-mono font-bold uppercase tracking-wider text-slate-800 shadow-sm backdrop-blur-sm mx-auto">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
                  <Store className="w-3.5 h-3.5 text-[#008BF8]" />
                  <span>
                    {heroEyebrow || "OFFICIAL AWS MARKETPLACE STOREFRONT LAUNCH PARTNER"}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-black tracking-tight text-slate-900 leading-[1.12]">
                  {!heroTitle || heroTitle === "Pioneering the Next Storefront Experience." ? (
                    <>
                      Pioneering the Next{" "}
                      <span className="text-gradient">Storefront Experience.</span>
                    </>
                  ) : (
                    heroTitle
                  )}
                </h1>

                <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-normal max-w-2xl mx-auto">
                  {heroSubtitle ||
                    "SaaSNova helped shape the AWS Marketplace Storefront journey — from concept to launch, enabling branded seller destinations for ISVs and enterprises."}
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Precision Horizon Gradient Line Connecting to Next Section */}
        <div className="absolute inset-x-0 bottom-0 h-[1.5px] pointer-events-none z-30" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FA0F9C]/50 via-[#008BF8]/60 to-transparent opacity-90" />
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════════
          2. OUR PARTNER ECOSYSTEM (HOMEPAGE TRUSTED ISVs IN 2 OPPOSING ROWS)
         ════════════════════════════════════════════════════════════════════════ */}
      <section
        id="partner-ecosystem"
        className="relative px-4 sm:px-6 lg:px-8 py-16 sm:py-20 max-w-7xl mx-auto scroll-mt-28 space-y-8"
      >
        <ScrollReveal once={false} variant="up" className="space-y-8">
          
          {/* Section Header (No ECOSYSTEM NETWORK text) */}
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-black text-slate-900 tracking-tight leading-tight">
              {ecosystemHeading || ecosystemSection?.headline || "Our Partner Ecosystem"}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed">
              {ecosystemSubtitle ||
                ecosystemSection?.subtitle ||
                "Trusted by 100+ leading SaaS ISVs scaling their co-sell and transaction volume through AWS Marketplace Storefront."}
            </p>
          </div>

          {/* 2 Opposing Pill Plinths Moving at Exact Homepage Speed (0.75px/frame) */}
          <StorefrontEcosystemMarquee row1Logos={row1Logos} row2Logos={row2Logos} />

        </ScrollReveal>
      </section>

      {/* ════════════════════════════════════════════════════════════════════════
          3. WHAT WE HELPED BUILD: OUR STOREFRONT JOURNEY (MERGED & BOX-FREE)
         ════════════════════════════════════════════════════════════════════════ */}
      <section
        id="what-we-helped-build"
        className="relative px-4 sm:px-6 lg:px-8 py-16 sm:py-20 max-w-6xl mx-auto scroll-mt-28"
      >
        <ScrollReveal once={false} variant="up" className="space-y-12">
          
          {/* Section Header */}
          <div className="space-y-3">
            <div className="h-1.5 w-12 bg-[#008BF8] rounded-full" />
            <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-black text-slate-900 tracking-tight leading-tight">
              {journeyHeadline || DEFAULT_STOREFRONT_JOURNEY_HEADLINE}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed max-w-2xl">
              {journeySubtitle || DEFAULT_STOREFRONT_JOURNEY_SUBTITLE}
            </p>
          </div>

          {/* Unified Linear Milestone Runway (100% Box-Free, Single Cohesive Blue Brand Palette) */}
          <div className="relative pt-4 pb-2">
            
            {/* Connecting Horizontal Horizon Line (Desktop) */}
            <div className="hidden lg:block absolute top-[34px] left-[60px] right-[60px] h-[2px] bg-slate-200" aria-hidden="true">
              <div className="absolute inset-0 bg-gradient-to-r from-[#008BF8]/60 via-[#008BF8] to-[#008BF8]/60" />
            </div>

            {/* Unified Milestone Columns */}
            <div
              className={`grid grid-cols-1 gap-10 lg:gap-10 items-stretch ${
                resolvedPhases.length === 2
                  ? "lg:grid-cols-2"
                  : resolvedPhases.length >= 4
                  ? "lg:grid-cols-4"
                  : "lg:grid-cols-3"
              }`}
            >
              {resolvedPhases.map((phase, idx) => (
                <div
                  key={`${phase.badge}-${idx}`}
                  className={`relative flex flex-col justify-between space-y-7 ${
                    idx > 0 ? "lg:border-l lg:border-slate-200/80 lg:pl-10" : ""
                  }`}
                >
                  <div className="space-y-5">
                    {/* Step Node */}
                    <div className="flex items-center gap-3">
                      <div className="relative z-10 w-12 h-12 rounded-2xl bg-white border-2 border-[#008BF8] text-[#008BF8] shadow-sm flex items-center justify-center font-mono font-black text-base">
                        {String(idx + 1).padStart(2, "0")}
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-mono font-black text-[#008BF8] uppercase tracking-wider">
                        <span>{phase.badge}</span>
                      </div>
                    </div>

                    {/* Box-Free Studio-3D Visual */}
                    {phase.visualSrc && (
                      <div className="flex justify-center lg:justify-start pt-1">
                        <Studio3DVisual
                          src={phase.visualSrc}
                          alt={phase.visualAlt || phase.title}
                          sizes="(max-width: 640px) 150px, 184px"
                          className="w-40 h-34 sm:w-44 sm:h-38"
                        />
                      </div>
                    )}

                    {/* Title & Narrative */}
                    <div className="space-y-2">
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                        {phase.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed font-normal">
                        {phase.description}
                      </p>
                    </div>

                    {/* Deliverables List (Clean, Box-Free) */}
                    {phase.deliverables.length > 0 && (
                      <div className="space-y-2.5 pt-2">
                        <div className="text-[11px] font-mono font-black text-slate-400 uppercase tracking-wider">
                          {phase.deliverablesLabel || "Core Deliverables"}
                        </div>
                        <ul className="space-y-2 text-xs sm:text-[13px] text-slate-700">
                          {phase.deliverables.map((deliv, dIdx) => (
                            <li key={dIdx} className="flex items-start gap-2.5">
                              <Check className="w-4 h-4 text-[#008BF8] shrink-0 mt-0.5" />
                              <span>{deliv}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </ScrollReveal>
      </section>

      {/* ════════════════════════════════════════════════════════════════════════
          4. STOREFRONT EXECUTIVE TESTIMONIALS (HOMEPAGE DESIGN & ORBITAL STAGE, BESPOKE STOREFRONT CONTENT)
         ════════════════════════════════════════════════════════════════════════ */}
      <section
        id="testimonials"
        className="relative px-3 py-12 sm:px-6 sm:py-16 lg:px-8 border-t border-slate-200/60 scroll-mt-28 lg:scroll-mt-32"
      >
        <ScrollReveal once={false} variant="up" className="mx-auto max-w-7xl w-full">
          <ExecutiveTestimonials
            stories={stories}
            heading={testimonialsHeading || "What Our Partners & Leaders Say"}
            subheading={
              testimonialsSubheading ||
              "Verified validation from AWS Marketplace leadership and Storefront launch partners."
            }
            compact={true}
          />
        </ScrollReveal>
      </section>

      {/* ════════════════════════════════════════════════════════════════════════
          6. CLOSING CALL TO ACTION (MATCHING SITEWIDE FINALE)
         ════════════════════════════════════════════════════════════════════════ */}
      <section
        id="storefront-cta"
        data-nav-title="Strategy Session"
        data-nav-subtitle="Book Discovery Call"
        className="relative w-full bg-[#F0F7FF] border-t-2 border-sky-200/90 overflow-hidden scroll-mt-24 lg:scroll-mt-28"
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
              href={closingCta?.primaryCtaLink || ctaSection?.ctaLink || pageContent?.heroCtaLink || resolvedClosing.primaryCtaLink}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-2 rounded-full px-6 h-[48px] sm:h-[50px] text-sm sm:text-[15px] font-extrabold text-white whitespace-nowrap cursor-pointer bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_8px_26px_rgba(250,15,156,0.45)] hover:-translate-y-0.5 active:scale-[0.98] transition-all w-full sm:w-auto"
            >
              <Calendar className="h-4 w-4 shrink-0" />
              <span>{closingCta?.primaryCtaText || ctaSection?.ctaText || pageContent?.heroCtaText || resolvedClosing.primaryCtaText}</span>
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
