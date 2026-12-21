"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  BarChart3,
  X,
  TrendingUp,
  Clock,
  Handshake,
  Target,
  Lightbulb,
  Check,
  ArrowRight,
} from "lucide-react";
import type { CaseStudyItem } from "./resourcesData";
import { renderMarkdownBlocks } from "./markdownRenderer";
import { DEFAULT_CHANNEL_COPY, type ResourceChannelCopy } from "./channelCopy";

interface CaseStudiesStageProps {
  initialCaseId?: string;
  caseStudies: CaseStudyItem[];
  copy?: ResourceChannelCopy;
}

export default function CaseStudiesStage({
  initialCaseId,
  caseStudies,
  copy,
}: CaseStudiesStageProps) {
  const [activeCase, setActiveCase] = useState<CaseStudyItem | null>(() => {
    if (initialCaseId) {
      return caseStudies.find((c) => c.id === initialCaseId) || null;
    }
    return null;
  });

  const dossierRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to top of dossier whenever a case study opens
  useEffect(() => {
    if (activeCase) {
      const scrollToTop = () => {
        const stageEl = dossierRef.current || document.getElementById("resources-stage");
        if (stageEl) {
          const y = stageEl.getBoundingClientRect().top + window.pageYOffset - 90;
          window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      };
      scrollToTop();
      const timer = setTimeout(scrollToTop, 60);
      return () => clearTimeout(timer);
    }
  }, [activeCase?.id]);

  const nextCase = activeCase
    ? caseStudies.find((c) => c.id !== activeCase.id) || caseStudies[0]
    : null;

  const handleCloseCase = () => {
    setActiveCase(null);
    const stageEl = document.getElementById("resources-stage");
    if (stageEl) {
      const y = stageEl.getBoundingClientRect().top + window.pageYOffset - 90;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  const handleSelectCase = (targetCase: CaseStudyItem) => {
    setActiveCase(targetCase);
    const stageEl = dossierRef.current || document.getElementById("resources-stage");
    if (stageEl) {
      const y = stageEl.getBoundingClientRect().top + window.pageYOffset - 90;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  // ══════════════════════════════════════════════════════════════════════════
  // VIEW 1: THE CUSTOMER SUCCESS DOSSIER (Rendered in DOM, toggled via display)
  // ══════════════════════════════════════════════════════════════════════════
  const currentCase = activeCase || caseStudies[0];

  return (
    <div className="space-y-6">
      <div
        id="case-study-dossier-stage"
        ref={dossierRef}
        style={{ display: activeCase ? "block" : "none" }}
        className="space-y-6 animate-fadeIn pb-12 scroll-mt-24"
      >
        {/* Dossier Container (Matching Reference Image Layout) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden text-slate-900">
          {/* 1. Header Bar: Icon + Case Study / Customer Success Stories + Close X */}
          <div className="px-6 sm:px-8 py-4 border-b border-slate-200/90 bg-white flex items-center justify-between select-none">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-sky-50 text-[#008BF8] border border-sky-100 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="font-extrabold text-slate-900 text-sm leading-tight">
                  Case Study
                </div>
                <div className="text-xs text-slate-500 font-normal">
                  Customer Success Stories
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseCase}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors px-3 py-1.5 rounded-full hover:bg-slate-100 border border-slate-200/70 cursor-pointer"
              id="case-study-close-btn" aria-label="Close case study"
            >
              <span>Close</span>
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

          <div className="p-6 sm:p-10 space-y-8">
            {/* 2. Centered Case Study Masthead (Same Serif Style as Blog, Centered) */}
            <div className="border-b border-slate-200/90 pb-6 space-y-3 text-center">
              <div className="space-y-1">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight font-serif">
                  SaaSNova Case Study
                </h2>
                <div className="text-xs sm:text-sm font-serif italic text-slate-500">
                  Attributable. Audited. Engineered.
                </div>
              </div>

              {/* Centered Metadata & Category Pills */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs font-mono text-slate-500 border-t border-slate-100">
                <div className="font-semibold">
                  Case #{currentCase.id === "arcticwolf" ? "01" : currentCase.id === "dataminr" ? "02" : "NEW"}{" "}
                  <span className="text-slate-300">|</span> {currentCase.client}
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-slate-100 text-slate-700">
                    {currentCase.badge}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-sky-50 text-[#008BF8]">
                    Hyperscaler Co-Sell
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700">
                    Verified ROI
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Hero Architectural Cut Banner (Deep Navy + Diagonal Cut + Pink Ribbon) */}
            <div className="relative rounded-3xl bg-gradient-to-r from-[#070D1E] via-[#0B1530] to-[#0A1B3B] text-white overflow-hidden shadow-lg border border-slate-800">
              {/* Right Side: Modern Glass Architecture Graphic with Diagonal Cut */}
              <div
                className="absolute right-0 top-0 bottom-0 w-full sm:w-[46%] lg:w-[42%] hidden sm:block pointer-events-none"
                style={{
                  clipPath: "polygon(18% 0%, 100% 0%, 100% 100%, 0% 100%)",
                }}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, rgba(7, 13, 30, 0.4) 0%, rgba(0, 139, 248, 0.25) 100%), repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 18px), repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 28px), linear-gradient(120deg, #0d2757 0%, #081630 100%)",
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070D1E]/90 via-transparent to-transparent" />
              </div>

              {/* Angled Brand Pink Accent Ribbon Along Diagonal Slash */}
              <div
                className="absolute right-0 top-0 bottom-0 w-[4px] sm:w-[6px] bg-[#FA0F9C] hidden sm:block pointer-events-none"
                style={{
                  right: "calc(46% - 3px)",
                  transform: "skewX(-10deg)",
                  boxShadow: "0 0 20px rgba(250, 15, 156, 0.6)",
                }}
              />

              {/* Left Side Content */}
              <div className="relative p-6 sm:p-10 space-y-4 max-w-xl z-10">
                {/* Client Logo (Direct, High-Visibility Sizing, Zero Background / Square / Pill) + Serial Label */}
                <div className="flex items-center gap-3">
                  <div className="h-10 flex items-center justify-center shrink-0">
                    <img
                      src={currentCase.logo}
                      alt={currentCase.client}
                      className="h-9 sm:h-10 w-auto object-contain"
                    />
                  </div>
                  <span className="text-slate-400">·</span>
                  <span className="text-[11px] font-mono font-bold tracking-wider text-slate-300 uppercase">
                    CASE STUDY •{" "}
                    {currentCase.refCode ||
                      (currentCase.id === "arcticwolf"
                        ? "SN-AW-01"
                        : currentCase.id === "dataminr"
                        ? "SN-DM-02"
                        : "VERIFIED")}
                  </span>
                </div>

                {/* Title */}
                <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-black text-white leading-[1.2] tracking-tight">
                  {currentCase.title}
                </h2>

                {/* Subhead */}
                <p className="text-xs sm:text-sm text-slate-300 font-normal leading-relaxed">
                  {currentCase.subtitle}
                </p>

                {currentCase.partnerTier && (
                  <span className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-sky-200 border border-white/15">
                    {currentCase.partnerTier}
                  </span>
                )}
              </div>
            </div>

            {(currentCase.beforeState || currentCase.afterState) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentCase.beforeState && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      Before SaaSNova
                    </span>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {currentCase.beforeState}
                    </p>
                  </div>
                )}
                {currentCase.afterState && (
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                    <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-emerald-700">
                      After SaaSNova
                    </span>
                    <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed font-medium">
                      {currentCase.afterState}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* 3. Three-Column Metrics Bar (Matching Reference Image) */}
            {(() => {
              const isPresetArctic = currentCase.id === "arcticwolf";
              const isPresetDataminr = currentCase.id === "dataminr";
              const m1 = isPresetArctic
                ? currentCase.results[1] || { num: "9X", label: "ROI Validated" }
                : isPresetDataminr
                ? currentCase.results[1] || currentCase.results[0] || { num: "9X", label: "ROI Validated" }
                : currentCase.results[0] || { num: "—", label: "Metric 1" };
              const m2 = isPresetArctic
                ? { num: "6 Months", label: "Time to Managed Status" }
                : isPresetDataminr
                ? { num: "<12mo", label: "Rising Star Grad" }
                : currentCase.results[1] || { num: "—", label: "Metric 2" };
              const m3 = isPresetArctic
                ? { num: "2,000+", label: "PSQLs Generated" }
                : isPresetDataminr
                ? { num: "$300K", label: "MDF Funding Secured" }
                : currentCase.results[2] || { num: "—", label: "Metric 3" };
              return (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                  {/* Metric 1 */}
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-sky-50 text-[#008BF8] border border-sky-100 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight font-mono tracking-tight">
                        {m1.num}
                      </div>
                      <div className="text-xs text-slate-500 font-medium">{m1.label}</div>
                    </div>
                  </div>

                  {/* Metric 2 */}
                  <div className="flex items-center gap-4 sm:border-l sm:border-slate-100 sm:pl-6">
                    <div className="w-12 h-12 rounded-full bg-sky-50 text-[#008BF8] border border-sky-100 flex items-center justify-center shrink-0">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight font-mono tracking-tight">
                        {m2.num}
                      </div>
                      <div className="text-xs text-slate-500 font-medium">{m2.label}</div>
                    </div>
                  </div>

                  {/* Metric 3 */}
                  <div className="flex items-center gap-4 sm:border-l sm:border-slate-100 sm:pl-6">
                    <div className="w-12 h-12 rounded-full bg-sky-50 text-[#008BF8] border border-sky-100 flex items-center justify-center shrink-0">
                      <Handshake className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight font-mono tracking-tight">
                        {m3.num}
                      </div>
                      <div className="text-xs text-slate-500 font-medium">{m3.label}</div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* 4. Lower Two-Column Section (Playbook Left + Executive Testimonial Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column (7 Cols): The Challenge, Our Approach, The Results */}
              <div className="lg:col-span-7 space-y-6">
                {/* The Challenge */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-pink-50 text-[#FA0F9C] border border-pink-100 flex items-center justify-center shrink-0">
                      <Target className="w-4 h-4" />
                    </div>
                    <h4 className="font-extrabold text-slate-900 text-base">
                      The Challenge
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-9">
                    {currentCase.challenge}
                  </p>
                </div>

                {/* Our Approach */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-sky-50 text-[#008BF8] border border-sky-100 flex items-center justify-center shrink-0">
                      <Lightbulb className="w-4 h-4" />
                    </div>
                    <h4 className="font-extrabold text-slate-900 text-base">
                      Our Approach
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-9">
                    {currentCase.solution}
                  </p>
                </div>

                {/* The Results */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <h4 className="font-extrabold text-slate-900 text-base">
                      The Results
                    </h4>
                  </div>
                  <ul className="space-y-2.5 pl-9">
                    {(() => {
                      const lines = (currentCase.benefits || "")
                        .split("\n")
                        .map((b) => b.trim())
                        .filter(Boolean);
                      if (lines.length > 0 && (lines.length > 1 || (currentCase.id !== "arcticwolf" && currentCase.id !== "dataminr"))) {
                        return lines.map((line, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{line}</span>
                          </li>
                        ));
                      }
                      if (currentCase.id === "arcticwolf") {
                        return (
                          <>
                            <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>2,000+ PSQLs generated through structured AWS field alignment</span>
                            </li>
                            <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>9X validated ROI across enterprise contracts and CPPO velocity</span>
                            </li>
                            <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>Graduated from Unmanaged to Official AWS Managed Partner in 6 months</span>
                            </li>
                            <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>300%+ pipeline quota attainment</span>
                            </li>
                          </>
                        );
                      }
                      return (
                        <>
                          <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>Secured $300K in AWS MDF co-marketing funding</span>
                          </li>
                          <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>Graduated from Rising Star to Managed Partner in under 12 months</span>
                          </li>
                          <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>9X validated ROI on cloud revenue and investor-grade proof</span>
                          </li>
                          <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>Direct drawdown from enterprise pre-committed cloud budgets</span>
                          </li>
                        </>
                      );
                    })()}
                  </ul>
                </div>
              </div>

              {/* Right Column (5 Cols): Executive Quote Card or Initial Context */}
              <div className="lg:col-span-5 space-y-4">
                {(() => {
                  const quoteText =
                    currentCase.quoteText ||
                    (currentCase.id === "arcticwolf"
                      ? "The structure of the pilot program exceeded all expectations. The data-driven full funnel planning model and co-sell scoring discussion challenged us to think in ways we haven't thought of before."
                      : currentCase.id === "dataminr"
                      ? "Building investor-grade proof and repeatable hyperscaler co-sell velocity in under a year was made possible through SaaSNova's hands-on execution."
                      : "");
                  const quoteAuthor =
                    currentCase.quoteAuthor ||
                    (currentCase.id === "arcticwolf"
                      ? "Megan Flanagan"
                      : currentCase.id === "dataminr"
                      ? "Enterprise Alliances Leadership"
                      : currentCase.client);
                  const quoteRole =
                    currentCase.quoteRole ||
                    (currentCase.id === "arcticwolf"
                      ? "VP Marketing & Global Cloud Alliances, Arctic Wolf"
                      : currentCase.id === "dataminr"
                      ? "Dataminr Cloud Ecosystems"
                      : currentCase.badge);
                  const initials = (quoteAuthor || currentCase.client || "CS")
                    .split(" ")
                    .map((w) => w.charAt(0))
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  if (quoteText) {
                    return (
                      <div className="p-7 rounded-3xl bg-sky-50/50 border border-sky-100 space-y-4 shadow-2xs">
                        <div className="text-4xl font-black text-[#FA0F9C] leading-none select-none font-serif">
                          &ldquo;
                        </div>
                        <p className="text-sm font-medium text-slate-800 italic leading-relaxed">
                          {quoteText}
                        </p>

                        <div className="flex items-center gap-3.5 pt-4 border-t border-sky-200/50">
                          <div className="w-11 h-11 rounded-full bg-[#008BF8] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                            {initials}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900 leading-tight">
                              {quoteAuthor}
                            </div>
                            <div className="text-xs text-slate-500 leading-snug">
                              {quoteRole}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div className="p-7 rounded-3xl bg-sky-50/50 border border-sky-100 space-y-3 shadow-2xs">
                      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#008BF8]">
                        Initial State &amp; Context
                      </div>
                      <p className="text-sm font-medium text-slate-800 leading-relaxed">
                        {currentCase.situation}
                      </p>
                      <div className="pt-3 border-t border-sky-200/50 flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-bold text-slate-900">{currentCase.client}</span>
                        <span>·</span>
                        <span>{currentCase.badge}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Optional Full Inside Case Study Deep-Dive Story */}
            {currentCase.fullContent && currentCase.fullContent.trim() && (
              <div className="pt-6 border-t border-slate-200 space-y-3">
                {renderMarkdownBlocks(currentCase.fullContent)}
              </div>
            )}

            {/* 5. Footer Actions (Brand Pink Button + Pure White Text) */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <Link
                href="https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws?month=2026-03"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-full font-bold text-xs !text-white bg-[#FA0F9C] hover:bg-[#E60085] shadow-md transition-all shrink-0 flex items-center gap-2 cursor-pointer"
              >
                <span>Book an Execution Session</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              {/* Hot-swap Switcher */}
              {nextCase && (
                <button
                  type="button"
                  onClick={() => handleSelectCase(nextCase)}
                  className="text-xs font-bold text-slate-600 hover:text-[#FA0F9C] flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Explore {nextCase.client} Case Study</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── VIEW 2: SIMPLE CLEAN CARDS ON STAGE ── */}
      <div
        id="case-studies-grid-stage"
        style={{ display: activeCase ? "none" : "block" }}
        className="space-y-6"
      >
      {/* ── 1. CLEAN STREAMLINED UTILITY BAR ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 max-w-5xl mx-auto">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
            {copy?.headline ?? DEFAULT_CHANNEL_COPY["case-studies"].headline}
          </h2>
          <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-pink-50 text-[#FA0F9C] border border-pink-200/80 flex items-center gap-1.5 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FA0F9C] animate-pulse" />
            <span>{copy?.eyebrow ?? DEFAULT_CHANNEL_COPY["case-studies"].eyebrow}</span>
          </span>
        </div>

        <Link
          href="https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws?month=2026-03"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-xs hover:shadow-sm active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <span>Book Strategy Session</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* ── Simple, Elegant Light Cards Grid ── */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {caseStudies.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-pink-200 transition-all duration-200 p-6 sm:p-8 flex flex-col justify-between"
          >
            <div className="space-y-5">
              {/* Header: Client Logo & Badge */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="h-11 flex items-center justify-center shrink-0">
                    <img
                      src={item.logo}
                      alt={item.client}
                      className="h-9 sm:h-10 w-auto object-contain"
                      loading="lazy"
                    />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-lg leading-tight">
                      {item.client}
                    </h3>
                    <span className="text-[11px] font-mono font-bold text-[#008BF8]">
                      {item.badge}
                    </span>
                  </div>
                </div>
              </div>

              {/* Subtitle & Title */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500 leading-snug">
                  {item.subtitle}
                </div>
                <h4 className="font-black text-slate-900 text-base sm:text-lg leading-snug">
                  {item.title}
                </h4>
              </div>

              {/* 3 Metric Chips */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {item.results.slice(0, 3).map((res, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-center"
                  >
                    <div className="text-base sm:text-lg font-black text-slate-900 font-mono tracking-tight">
                      {res.num}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 font-bold uppercase truncate mt-0.5">
                      {res.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action with Signature Brand Pink Pill Button */}
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 font-mono">
                Attributable Evidence
              </span>
              <button
                type="button"
                data-case-id={item.id}
                onClick={() => handleSelectCase(item)}
                className="px-5 py-2.5 rounded-full text-xs font-bold !text-white bg-[#FA0F9C] hover:bg-[#E60085] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs hover:shadow-md hover:scale-[1.02]"
              >
                <span>View Full Case Study</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
}