"use client";

import Link from "next/link";
import { ArrowRight, Calendar, ChevronRight } from "lucide-react";
import SolutionSCurveFlow, {
  type SCurveAccent,
  type SCurveNodeVisual,
  type SCurveSolutionData,
} from "@/components/solutions/SolutionSCurveFlow";

export interface SolutionSuiteItem extends SCurveSolutionData {
  id: string;
  name: string;
  tag: string;
  problemPrompt: string;
  resolutionText: string;
  solutionName: string;
  solutionDescription: string;
  briefingCtaText?: string;
  briefingCtaLink?: string;
  visuals?: { src: string; alt: string }[];
}

const ACCENTS: Record<
  SCurveAccent,
  {
    text: string;
    radio: string;
    dot: string;
    tagOn: string;
    cardOn: string;
  }
> = {
  pink: {
    text: "text-[#FA0F9C]",
    radio: "border-[#FA0F9C]",
    dot: "bg-[#FA0F9C]",
    tagOn: "bg-pink-50 text-[#FA0F9C] border-pink-200/90",
    cardOn: "border-2 border-[#FA0F9C] ring-4 ring-pink-100/80 shadow-[0_8px_24px_rgba(250,15,156,0.14),0_2px_0_#f472b6]",
  },
  blue: {
    text: "text-[#008BF8]",
    radio: "border-[#008BF8]",
    dot: "bg-[#008BF8]",
    tagOn: "bg-sky-50 text-[#008BF8] border-sky-200/90",
    cardOn: "border-2 border-[#008BF8] ring-4 ring-sky-100/80 shadow-[0_8px_24px_rgba(0,139,248,0.14),0_2px_0_#38bdf8]",
  },
  emerald: {
    text: "text-[#10B981]",
    radio: "border-[#10B981]",
    dot: "bg-[#10B981]",
    tagOn: "bg-emerald-50 text-[#10B981] border-emerald-200/90",
    cardOn: "border-2 border-[#10B981] ring-4 ring-emerald-100/80 shadow-[0_8px_24px_rgba(16,185,129,0.14),0_2px_0_#34d399]",
  },
};

const CARD_IDLE =
  "bg-slate-50/70 border border-slate-200/90 shadow-[0_1px_0_#e2e8f0,0_2px_0_#d5dee9,0_8px_20px_-4px_rgba(15,23,42,0.04)]";

/** Challenge cards → selected solution detail, shared by Programs, Services and GTM & Ops on phones. */
export default function SolutionSuiteMobile<T extends string>({
  id,
  accent,
  tabs,
  items,
  activeTab,
  onSelect,
  onClear,
  suiteHeadline,
  suiteSubtitle,
  exploreLabel,
  row1Default,
  row2Default,
  defaultVisuals,
  briefingFallbackLink,
}: {
  id: string;
  accent: SCurveAccent;
  tabs: readonly T[];
  items: Record<T, SolutionSuiteItem>;
  activeTab: T | null;
  onSelect: (tab: T) => void;
  onClear: () => void;
  suiteHeadline: string;
  suiteSubtitle: string;
  exploreLabel: string;
  row1Default: string;
  row2Default: string;
  defaultVisuals: readonly [SCurveNodeVisual, SCurveNodeVisual, SCurveNodeVisual];
  briefingFallbackLink: string;
}) {
  const theme = ACCENTS[accent];
  const active = activeTab ? items[activeTab] : null;

  const select = (tab: T) => {
    onSelect(tab);
    window.setTimeout(() => {
      document.getElementById(`${id}-detail`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <section id={id} className="lg:hidden relative px-4 pt-8 pb-14 scroll-mt-24">
      <div className="text-center space-y-2">
        <h2 className="text-[26px] font-black text-slate-900 tracking-tight leading-[1.16]">
          {active ? active.solutionName : suiteHeadline}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {active ? active.solutionDescription : suiteSubtitle}
        </p>
      </div>

      {!active ? (
        <div className="mt-7 space-y-4">
          {tabs.map((tab) => {
            const item = items[tab];
            if (!item) return null;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => select(tab)}
                className={`relative w-full text-left rounded-3xl p-5 flex flex-col gap-4 active:scale-[0.99] transition-transform ${CARD_IDLE}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {item.tag}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
                <div className="space-y-1.5 py-1">
                  <h3 className="text-base font-bold text-slate-800 leading-snug">&ldquo;{item.problemPrompt}&rdquo;</h3>
                  <p className="text-xs font-semibold text-slate-500">{item.resolutionText}</p>
                </div>
                <div className={`pt-3 border-t border-slate-200/70 text-xs font-bold flex items-center justify-between ${theme.text}`}>
                  <span>{exploreLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-7 space-y-3.5">
          <div className="flex items-center justify-between px-1">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">Choose Challenge</div>
            <button type="button" onClick={onClear} className="text-[11px] font-bold text-slate-400">
              View All &times;
            </button>
          </div>

          {tabs.map((tab) => {
            const item = items[tab];
            if (!item) return null;
            const isSelected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => select(tab)}
                aria-pressed={isSelected}
                className={`relative w-full text-left rounded-2xl p-4 flex flex-col gap-3 transition-all ${
                  isSelected ? `bg-white ${theme.cardOn}` : CARD_IDLE
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 bg-white ${
                        isSelected ? theme.radio : "border-slate-300"
                      }`}
                    >
                      {isSelected && <span className={`h-2 w-2 rounded-full ${theme.dot}`} />}
                    </span>
                    <span
                      className={`text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-0.5 rounded-full border ${
                        isSelected ? theme.tagOn : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {item.tag}
                    </span>
                  </div>
                  {isSelected && (
                    <span className={`text-xs font-bold flex items-center gap-0.5 shrink-0 ${theme.text}`}>
                      <span>Active</span>
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  )}
                </div>
                <div className="space-y-1.5 pl-7">
                  <h3 className={`text-sm font-bold leading-snug ${isSelected ? "text-slate-900" : "text-slate-700"}`}>
                    &ldquo;{item.problemPrompt}&rdquo;
                  </h3>
                  <p className={`text-xs font-semibold ${isSelected ? theme.text : "text-slate-500"}`}>
                    {item.resolutionText}
                  </p>
                </div>
              </button>
            );
          })}

          <SolutionDetailMobile
            key={activeTab}
            id={`${id}-detail`}
            item={active}
            accent={accent}
            row1Default={row1Default}
            row2Default={row2Default}
            visuals={
              active.visuals && active.visuals.length === 3
                ? (active.visuals as unknown as typeof defaultVisuals)
                : defaultVisuals
            }
            briefingFallbackLink={briefingFallbackLink}
          />
        </div>
      )}
    </section>
  );
}

function SolutionDetailMobile({
  id,
  item,
  accent,
  row1Default,
  row2Default,
  visuals,
  briefingFallbackLink,
}: {
  id: string;
  item: SolutionSuiteItem;
  accent: SCurveAccent;
  row1Default: string;
  row2Default: string;
  visuals: readonly [SCurveNodeVisual, SCurveNodeVisual, SCurveNodeVisual];
  briefingFallbackLink: string;
}) {
  return (
    <div id={id} className="pt-6 space-y-7 scroll-mt-24">
      <SolutionSCurveFlow
        accent={accent}
        row1Eyebrow={item.row1Eyebrow || row1Default}
        row2Eyebrow={item.row2Eyebrow || row2Default}
        visuals={visuals}
        data={item}
      />

      <div className="pt-5 border-t border-slate-200/80">
        <Link
          href={item.briefingCtaLink || briefingFallbackLink}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2.5 px-5 h-[48px] rounded-full text-white font-extrabold text-sm bg-gradient-to-r from-[#FA0F9C] to-[#E60085] shadow-[0_4px_18px_rgba(250,15,156,0.32)] active:scale-[0.98] transition-all"
        >
          <Calendar className="w-4 h-4 shrink-0" />
          <span className="truncate">{item.briefingCtaText || `Book ${item.name} Briefing`}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </Link>
      </div>
    </div>
  );
}
