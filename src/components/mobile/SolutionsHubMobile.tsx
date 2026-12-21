"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Rocket,
  Briefcase,
  Settings,
  TrendingUp,
  Target,
  Zap,
  ArrowRight,
  ArrowDown,
  Check,
} from "lucide-react";
import {
  CategoryWatermark,
  type HomeSolutionsCategory,
  type HomeSolutionsChallenge,
  type HomeSolutionsHubData,
} from "@/components/SolutionsHub";

const ICON_MAP = { Rocket, Briefcase, Settings, TrendingUp, Target, Zap } as const;

function scrollToId(id: string) {
  requestAnimationFrame(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

/** Home "Solutions Hub" on phones: each step opens inline under the card that was tapped. */
export default function SolutionsHubMobile({ data }: { data?: HomeSolutionsHubData | null }) {
  const [selectedCatId, setSelectedCatId] = useState<HomeSolutionsCategory["id"] | null>(null);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);

  if (!data) return null;
  const categories = data.categories || [];

  const selectCategory = (catId: HomeSolutionsCategory["id"]) => {
    setSelectedChallengeId(null);
    if (selectedCatId === catId) {
      setSelectedCatId(null);
      return;
    }
    setSelectedCatId(catId);
    scrollToId(`m-hub-cat-${catId}`);
  };

  const selectChallenge = (challengeId: string) => {
    setSelectedChallengeId(challengeId);
    scrollToId(`m-hub-ch-${challengeId}`);
  };

  return (
    <div className="lg:hidden relative">
      <div className="text-center mb-6 space-y-2.5 px-1">
        <h2 className="text-[1.75rem] sm:text-4xl font-black tracking-tight text-slate-900 leading-[1.15] text-balance">
          {data.headline}
        </h2>
        <p className="text-[15px] sm:text-lg text-slate-600 leading-relaxed text-pretty">{data.subtitle}</p>
      </div>

      <div className="space-y-3.5">
        {categories.map((cat) => {
          const isActive = selectedCatId === cat.id;
          const Icon = ICON_MAP[cat.iconName] || Rocket;

          return (
            <div key={cat.id} id={`m-hub-cat-${cat.id}`} className="scroll-mt-24">
              <button
                type="button"
                onClick={() => selectCategory(cat.id)}
                aria-expanded={isActive}
                aria-controls={`m-hub-panel-${cat.id}`}
                className={`relative w-full text-left p-4 rounded-2xl flex items-center justify-between gap-3 border-2 bg-white transition-colors shadow-[0_4px_0_#cbd5e1,0_10px_24px_rgba(15,23,42,0.06)] active:translate-y-0.5 active:shadow-[0_2px_0_#cbd5e1,0_6px_14px_rgba(15,23,42,0.06)] ${
                  isActive ? cat.activeCardBorder : "border-slate-200/90"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    style={{
                      color: cat.themeColor,
                      background: `${cat.themeColor}12`,
                      borderColor: `${cat.themeColor}30`,
                    }}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border shadow-2xs"
                  >
                    <Icon className="w-6 h-6 stroke-[1.8]" />
                  </span>
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-[15.5px] font-bold text-slate-900 leading-snug">{cat.problemPrompt}</h3>
                    <p style={{ color: cat.themeColor }} className="text-[12.5px] font-bold leading-tight">
                      {cat.calloutText}
                    </p>
                  </div>
                </div>

                <div className="relative flex items-center justify-center shrink-0">
                  {!isActive && (
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: cat.themeColor }}
                      className="absolute inset-0 rounded-full animate-ping opacity-30 pointer-events-none"
                    />
                  )}
                  <span
                    style={{
                      background: isActive ? "#F1F5F9" : cat.themeColor,
                      color: isActive ? "#64748B" : "#FFFFFF",
                      boxShadow: isActive ? "0 2px 0 #e2e8f0" : `0 2px 0 rgba(0,0,0,0.18), 0 4px 12px ${cat.themeColor}60`,
                    }}
                    className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full"
                  >
                    <ArrowDown className={`w-4 h-4 transition-transform duration-300 ${isActive ? "rotate-180" : ""}`} />
                  </span>
                </div>

                {isActive && (
                  <span
                    aria-hidden="true"
                    style={{ borderTopColor: cat.themeColor }}
                    className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-0 h-0 border-x-[8px] border-x-transparent border-t-[10px] z-20"
                  />
                )}
              </button>

              {isActive && (
                <ChallengePanel
                  id={`m-hub-panel-${cat.id}`}
                  category={cat}
                  selectedChallengeId={selectedChallengeId}
                  onSelect={selectChallenge}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChallengePanel({
  id,
  category,
  selectedChallengeId,
  onSelect,
}: {
  id: string;
  category: HomeSolutionsCategory;
  selectedChallengeId: string | null;
  onSelect: (challengeId: string) => void;
}) {
  const CatIcon = ICON_MAP[category.iconName] || Rocket;
  const theme = category.themeColor;

  return (
    <div
      id={id}
      className="mt-4 bg-white rounded-3xl p-4 border-2 border-slate-200/90 shadow-[0_4px_0_#cbd5e1,0_12px_28px_rgba(15,23,42,0.06)] space-y-3"
    >
      <div className="flex items-center justify-between gap-3 px-0.5">
        <h3 className="text-lg font-black tracking-tight text-slate-900">Your challenge</h3>
        <span
          style={{ color: theme, background: `${theme}12`, borderColor: `${theme}25` }}
          className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border tracking-wide uppercase"
        >
          {category.title}
        </span>
      </div>

      {category.challenges.map((ch) => {
        const isSelected = selectedChallengeId === ch.id;
        return (
          <div key={ch.id} id={`m-hub-ch-${ch.id}`} className="scroll-mt-24 space-y-3">
            <button
              type="button"
              onClick={() => onSelect(ch.id)}
              aria-pressed={isSelected}
              style={{ boxShadow: isSelected ? `0 2px 0 ${theme}` : "0 2px 0 #e2e8f0" }}
              className={`w-full text-left p-3.5 rounded-2xl flex items-center justify-between gap-3 border-2 transition-colors ${
                isSelected ? `${category.activeCardBg} ${category.activeCardBorder}` : "bg-white border-slate-200/80"
              }`}
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <span
                  style={{ borderColor: isSelected ? theme : undefined }}
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 bg-white ${
                    isSelected ? "" : "border-slate-300"
                  }`}
                >
                  {isSelected && <span style={{ background: theme }} className="h-2 w-2 rounded-full" />}
                </span>
                <div className="space-y-1.5 min-w-0 flex-1">
                  <h4 className={`text-[14.5px] font-bold leading-snug ${isSelected ? "text-slate-900" : "text-slate-800"}`}>
                    {ch.problemPrompt}
                  </h4>
                  <span
                    style={
                      isSelected
                        ? { color: theme, backgroundColor: `${theme}14`, borderColor: `${theme}30` }
                        : undefined
                    }
                    className={`inline-block text-[12px] font-semibold px-2 py-0.5 rounded-md border max-w-full ${
                      isSelected ? "" : "text-slate-500 bg-slate-100/80 border-slate-200/60"
                    }`}
                  >
                    {ch.resolutionText}
                  </span>
                </div>
              </div>
              <span
                style={{ background: theme }}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white shadow-xs transition-opacity ${
                  isSelected ? "opacity-100" : "opacity-0"
                }`}
              >
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
            </button>

            {isSelected && <SolutionCard challenge={ch} theme={theme} />}
          </div>
        );
      })}

      {selectedChallengeId === null && (
        <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-slate-200/90 bg-gradient-to-br from-white via-slate-50/40 to-slate-50/80 p-4 flex items-center gap-3.5">
          <CategoryWatermark categoryId={`m-${category.id}`} themeColor={theme} />
          <span
            style={{ background: `${theme}12`, color: theme, borderColor: `${theme}28` }}
            className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 shadow-2xs"
          >
            <CatIcon className="w-5.5 h-5.5 stroke-[1.8]" />
          </span>
          <div className="relative z-10 space-y-0.5">
            <h4 className="text-[15px] font-black text-slate-900 tracking-tight">Select a challenge to view roadmap</h4>
            <p className="text-[12.5px] text-slate-500 leading-snug">
              Choose your current growth bottleneck to reveal tailored {category.title.toLowerCase()} deliverables &amp; milestones.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function SolutionCard({ challenge, theme }: { challenge: HomeSolutionsChallenge; theme: string }) {
  return (
    <div
      style={{ borderColor: `${theme}35` }}
      className="rounded-2xl p-4 bg-gradient-to-br from-white via-white to-slate-50/60 border-2 shadow-[0_4px_0_#cbd5e1,0_12px_28px_rgba(15,23,42,0.06)] space-y-4"
    >
      <div className="space-y-1.5">
        <h3 className="text-[1.35rem] font-black text-slate-900 tracking-tight leading-tight">{challenge.solutionName}</h3>
        <p className="text-[14.5px] text-slate-700 leading-relaxed">{challenge.solutionDescription}</p>
      </div>

      <div className="space-y-2.5">
        {challenge.pillars.map((p, idx) => {
          const PillarIcon = ICON_MAP[p.iconName] || TrendingUp;
          return (
            <div
              key={idx}
              className="p-3 rounded-xl bg-white/90 border border-slate-200/90 shadow-[0_2px_0_#e2e8f0] flex items-start gap-3"
            >
              <span
                style={{ color: theme, background: `${theme}12`, borderColor: `${theme}25` }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border shadow-2xs"
              >
                <PillarIcon className="w-4 h-4 stroke-[2.2]" />
              </span>
              <div className="min-w-0">
                <h4 className="text-[14px] font-bold text-slate-900 leading-snug">{p.label}</h4>
                <p className="text-[12.5px] text-slate-500 leading-snug mt-0.5">{p.detail}</p>
              </div>
            </div>
          );
        })}
      </div>

      <Link
        href={challenge.href}
        style={{ background: theme, boxShadow: `0 4px 0 rgba(0,0,0,0.18), 0 8px 20px -2px ${theme}40` }}
        className="w-full inline-flex items-center justify-center gap-2 h-12 px-5 rounded-full font-bold text-[14.5px] text-white active:translate-y-0.5 active:shadow-sm transition-all"
      >
        <span className="truncate">{challenge.ctaText}</span>
        <ArrowRight className="w-4 h-4 shrink-0" />
      </Link>
    </div>
  );
}
