"use client";

import { useState } from "react";
import { Image as ImageIcon, Plus, Save, Trash2, X } from "lucide-react";
import type { BrandStory } from "@/components/ExecutiveTestimonials";
import type { HomeExecutionEngineData } from "@/components/ExecutionEngineSection";
import type { HomeSolutionsHubData } from "@/components/SolutionsHub";
import type { HomeStorefrontData } from "@/components/StorefrontSection";
import type { FinalCTAData } from "@/components/FinalCTA";

const inputClass = (dirty: boolean) =>
  `w-full px-3 py-2 text-xs rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition ${
    dirty
      ? "border-amber-400 bg-amber-50/45 ring-1 ring-amber-300/70"
      : "border-slate-200 bg-white hover:border-slate-300"
  }`;

/* ── 1. HOME EXECUTION ENGINE EDITOR ── */
export function HomeExecutionEngineEditor({
  data,
  saved,
  onChange,
  onOpenAvatarPicker,
  onOpenStageImagePicker,
}: {
  data: HomeExecutionEngineData;
  saved: HomeExecutionEngineData | null;
  onChange: (next: HomeExecutionEngineData) => void;
  onOpenAvatarPicker: () => void;
  onOpenStageImagePicker?: (stageIndex: number) => void;
}) {
  const defaultStageImages = [
    "/images/how-we-execute/stage-1.jpg",
    "/images/how-we-execute/stage-2.jpg",
    "/images/how-we-execute/stage-3.jpg",
    "/images/how-we-execute/stage-4.jpg",
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Section Headline
          </label>
          <input
            type="text"
            value={data.headline}
            onChange={(e) => onChange({ ...data, headline: e.target.value })}
            className={`${inputClass(data.headline !== (saved?.headline ?? ""))} font-bold text-sm text-[#0F1923]`}
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Section Narrative Subtitle
          </label>
          <textarea
            rows={2}
            value={data.subtitle}
            onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
            className={inputClass(data.subtitle !== (saved?.subtitle ?? ""))}
          />
        </div>

        {/* Clickable Author Avatar Placeholder */}
        <div className="md:col-span-2 space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Author Portrait &amp; Attribution
          </label>
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <button
              type="button"
              onClick={onOpenAvatarPicker}
              className={`p-2.5 rounded-xl border-2 border-dashed flex items-center gap-3 cursor-pointer transition shrink-0 ${
                data.authorAvatar !== (saved?.authorAvatar ?? "")
                  ? "border-amber-400 bg-amber-50/45"
                  : "border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8]"
              }`}
              title="Click to replace avatar from Media Vault"
            >
              <div className="w-12 h-12 rounded-lg border border-slate-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                {data.authorAvatar ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={data.authorAvatar}
                    alt={data.authorName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-5 h-5 text-slate-300" />
                )}
              </div>
              <div className="text-left">
                <span className="text-[11px] font-bold text-[#0F1923] block">
                  Author Avatar
                </span>
                <span className="text-[10.5px] font-semibold text-[#008BF8]">
                  Pick from Vault
                </span>
              </div>
            </button>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={data.authorName}
                onChange={(e) => onChange({ ...data, authorName: e.target.value })}
                placeholder="Author Name"
                className={inputClass(data.authorName !== (saved?.authorName ?? ""))}
              />
              <input
                type="text"
                value={data.authorRole}
                onChange={(e) => onChange({ ...data, authorRole: e.target.value })}
                placeholder="Author Role"
                className={inputClass(data.authorRole !== (saved?.authorRole ?? ""))}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stage 1 & Stage 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
        <div className="p-3.5 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-2">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
            Stage 01
          </span>
          <input
            type="text"
            value={data.stage1.title}
            onChange={(e) =>
              onChange({ ...data, stage1: { ...data.stage1, title: e.target.value } })
            }
            placeholder="Stage 1 Title"
            className={`${inputClass(
              data.stage1.title !== (saved?.stage1.title ?? "")
            )} font-semibold`}
          />
          <textarea
            rows={2}
            value={data.stage1.description}
            onChange={(e) =>
              onChange({
                ...data,
                stage1: { ...data.stage1, description: e.target.value },
              })
            }
            placeholder="Stage 1 Description"
            className={inputClass(
              data.stage1.description !== (saved?.stage1.description ?? "")
            )}
          />
        </div>

        <div className="p-3.5 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-2">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
            Stage 02
          </span>
          <input
            type="text"
            value={data.stage2.title}
            onChange={(e) =>
              onChange({ ...data, stage2: { ...data.stage2, title: e.target.value } })
            }
            placeholder="Stage 2 Title"
            className={`${inputClass(
              data.stage2.title !== (saved?.stage2.title ?? "")
            )} font-semibold`}
          />
          <textarea
            rows={2}
            value={data.stage2.description}
            onChange={(e) =>
              onChange({
                ...data,
                stage2: { ...data.stage2, description: e.target.value },
              })
            }
            placeholder="Stage 2 Description"
            className={inputClass(
              data.stage2.description !== (saved?.stage2.description ?? "")
            )}
          />
        </div>
      </div>

      {/* Stage 3 Workstreams */}
      <div className="pt-2 border-t border-slate-100 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700">
            Stage 03 Workstreams ({data.stage3.workstreams.length})
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            {data.stage3.badge}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {data.stage3.workstreams.map((ws, idx) => (
            <div
              key={ws.num || idx}
              className="p-3 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-mono font-bold text-[#008BF8]">
                  #{ws.num}
                </span>
                <input
                  type="text"
                  value={ws.chip}
                  onChange={(e) => {
                    const next = [...data.stage3.workstreams];
                    next[idx] = { ...ws, chip: e.target.value };
                    onChange({
                      ...data,
                      stage3: { ...data.stage3, workstreams: next },
                    });
                  }}
                  className="text-[10.5px] font-semibold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200 max-w-[140px]"
                />
              </div>
              <input
                type="text"
                value={ws.title}
                onChange={(e) => {
                  const next = [...data.stage3.workstreams];
                  next[idx] = { ...ws, title: e.target.value };
                  onChange({
                    ...data,
                    stage3: { ...data.stage3, workstreams: next },
                  });
                }}
                className={`${inputClass(
                  ws.title !== (saved?.stage3.workstreams[idx]?.title ?? "")
                )} font-semibold`}
              />
              <textarea
                rows={2}
                value={ws.description}
                onChange={(e) => {
                  const next = [...data.stage3.workstreams];
                  next[idx] = { ...ws, description: e.target.value };
                  onChange({
                    ...data,
                    stage3: { ...data.stage3, workstreams: next },
                  });
                }}
                className={inputClass(
                  ws.description !== (saved?.stage3.workstreams[idx]?.description ?? "")
                )}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Stage 4 Outcome */}
      <div className="p-3.5 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-2">
        <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
          Stage 04 · Outcome
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            value={data.stage4.title}
            onChange={(e) =>
              onChange({ ...data, stage4: { ...data.stage4, title: e.target.value } })
            }
            placeholder="Outcome Title"
            className={`${inputClass(
              data.stage4.title !== (saved?.stage4.title ?? "")
            )} font-semibold`}
          />
          <input
            type="text"
            value={data.stage4.description}
            onChange={(e) =>
              onChange({
                ...data,
                stage4: { ...data.stage4, description: e.target.value },
              })
            }
            placeholder="Outcome Description"
            className={inputClass(
              data.stage4.description !== (saved?.stage4.description ?? "")
            )}
          />
        </div>
      </div>

      {/* 4 Orbital Stage Visuals */}
      {onOpenStageImagePicker && (
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Execution Orbital Stage Visuals (Click any visual to replace from Media Vault)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {defaultStageImages.map((fallbackSrc, idx) => {
              const currentSrc = data.stageImages?.[idx] || fallbackSrc;
              const savedSrc = saved?.stageImages?.[idx] || fallbackSrc;
              const isDirty = currentSrc !== savedSrc;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onOpenStageImagePicker(idx)}
                  className={`p-2.5 rounded-xl border-2 border-dashed flex flex-col items-center gap-2 cursor-pointer transition text-center group ${
                    isDirty
                      ? "border-amber-400 bg-amber-50/45"
                      : "border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] hover:bg-[#008BF8]/4"
                  }`}
                >
                  <div className="w-16 h-16 rounded-lg border border-slate-200 bg-white overflow-hidden flex items-center justify-center p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentSrc}
                      alt={`Stage ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-[11px] font-bold text-[#0F1923]">
                    Stage 0{idx + 1} Visual
                  </span>
                  <span className="text-[10px] font-semibold text-[#008BF8]">
                    Pick from Vault
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── 2. HOME SOLUTIONS HUB EDITOR (COMPACT TABS, MAPPED TO LIVE DATA) ── */
export function HomeSolutionsHubEditor({
  data,
  saved,
  onChange,
}: {
  data: HomeSolutionsHubData;
  saved: HomeSolutionsHubData | null;
  onChange: (next: HomeSolutionsHubData) => void;
}) {
  const [catIdx, setCatIdx] = useState(0);
  const [challengeIdx, setChallengeIdx] = useState(0);

  const safeCatIdx = Math.min(catIdx, Math.max(0, data.categories.length - 1));
  const activeCategory = data.categories[safeCatIdx];
  const savedCategory = saved?.categories[safeCatIdx];

  const challenges = activeCategory?.challenges || [];
  const safeChallengeIdx = Math.min(challengeIdx, Math.max(0, challenges.length - 1));
  const activeChallenge = challenges[safeChallengeIdx];
  const savedChallenge = savedCategory?.challenges[safeChallengeIdx];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Solutions Hub Headline
          </label>
          <input
            type="text"
            value={data.headline}
            onChange={(e) => onChange({ ...data, headline: e.target.value })}
            className={`${inputClass(data.headline !== (saved?.headline ?? ""))} font-bold`}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Solutions Hub Subtitle
          </label>
          <input
            type="text"
            value={data.subtitle}
            onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
            className={inputClass(data.subtitle !== (saved?.subtitle ?? ""))}
          />
        </div>
      </div>

      {/* Category Switcher Tabs */}
      {activeCategory && (
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {data.categories.map((cat, idx) => {
              const catDirty =
                JSON.stringify(cat) !== JSON.stringify(saved?.categories[idx]);
              const isSelected = idx === safeCatIdx;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCatIdx(idx);
                    setChallengeIdx(0);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    isSelected
                      ? "bg-[#008BF8] text-white"
                      : catDirty
                      ? "bg-amber-50 text-amber-900 border border-amber-300"
                      : "bg-[#F5F7FB] text-slate-700 hover:bg-slate-200/70"
                  }`}
                >
                  <span>{cat.title}</span>
                  {catDirty && !isSelected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Category Button Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-xl bg-[#F5F7FB]/70 border border-slate-200/80">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Category Button Name
              </label>
              <input
                type="text"
                value={activeCategory.title}
                onChange={(e) => {
                  const cats = [...data.categories];
                  cats[safeCatIdx] = { ...activeCategory, title: e.target.value };
                  onChange({ ...data, categories: cats });
                }}
                className={`${inputClass(
                  activeCategory.title !== (savedCategory?.title ?? "")
                )} font-semibold`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Category Button Prompt
              </label>
              <input
                type="text"
                value={activeCategory.problemPrompt}
                onChange={(e) => {
                  const cats = [...data.categories];
                  cats[safeCatIdx] = {
                    ...activeCategory,
                    problemPrompt: e.target.value,
                  };
                  onChange({ ...data, categories: cats });
                }}
                className={inputClass(
                  activeCategory.problemPrompt !== (savedCategory?.problemPrompt ?? "")
                )}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Category Button Callout
              </label>
              <input
                type="text"
                value={activeCategory.calloutText}
                onChange={(e) => {
                  const cats = [...data.categories];
                  cats[safeCatIdx] = { ...activeCategory, calloutText: e.target.value };
                  onChange({ ...data, categories: cats });
                }}
                className={inputClass(
                  activeCategory.calloutText !== (savedCategory?.calloutText ?? "")
                )}
              />
            </div>
          </div>

          {/* Challenge Item Selector + Editor */}
          {activeChallenge && (
            <div className="p-4 rounded-xl border border-slate-200/85 bg-white space-y-3.5">
              <div className="space-y-1.5 pb-2.5 border-b border-slate-100">
                <span className="text-[11px] font-semibold text-slate-500 block">
                  Select Challenge Option to Edit
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {challenges.map((ch, idx) => {
                    const isSelected = idx === safeChallengeIdx;
                    const chDirty =
                      JSON.stringify(ch) !==
                      JSON.stringify(savedCategory?.challenges[idx]);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setChallengeIdx(idx)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                          isSelected
                            ? "bg-[#0F1923] text-white"
                            : chDirty
                            ? "bg-amber-50 text-amber-900 border border-amber-300"
                            : "bg-[#F5F7FB] text-slate-600 hover:bg-slate-200/60"
                        }`}
                      >
                        <span>{ch.solutionName}</span>
                        {chDirty && !isSelected && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Challenge Button Question
                  </label>
                  <input
                    type="text"
                    value={activeChallenge.problemPrompt}
                    onChange={(e) => {
                      const cats = [...data.categories];
                      const nextChallenges = [...challenges];
                      nextChallenges[safeChallengeIdx] = {
                        ...activeChallenge,
                        problemPrompt: e.target.value,
                      };
                      cats[safeCatIdx] = { ...activeCategory, challenges: nextChallenges };
                      onChange({ ...data, categories: cats });
                    }}
                    className={inputClass(
                      activeChallenge.problemPrompt !==
                        (savedChallenge?.problemPrompt ?? "")
                    )}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Challenge Button Pill (&ldquo;Resolved by: ...&rdquo;)
                  </label>
                  <input
                    type="text"
                    value={activeChallenge.resolutionText}
                    onChange={(e) => {
                      const cats = [...data.categories];
                      const nextChallenges = [...challenges];
                      nextChallenges[safeChallengeIdx] = {
                        ...activeChallenge,
                        resolutionText: e.target.value,
                      };
                      cats[safeCatIdx] = { ...activeCategory, challenges: nextChallenges };
                      onChange({ ...data, categories: cats });
                    }}
                    className={inputClass(
                      activeChallenge.resolutionText !==
                        (savedChallenge?.resolutionText ?? "")
                    )}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Solution Headline (Button / Card Title)
                  </label>
                  <input
                    type="text"
                    value={activeChallenge.solutionName}
                    onChange={(e) => {
                      const cats = [...data.categories];
                      const nextChallenges = [...challenges];
                      nextChallenges[safeChallengeIdx] = {
                        ...activeChallenge,
                        solutionName: e.target.value,
                      };
                      cats[safeCatIdx] = { ...activeCategory, challenges: nextChallenges };
                      onChange({ ...data, categories: cats });
                    }}
                    className={`${inputClass(
                      activeChallenge.solutionName !==
                        (savedChallenge?.solutionName ?? "")
                    )} font-semibold`}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Solution Description
                  </label>
                  <textarea
                    rows={2}
                    value={activeChallenge.solutionDescription}
                    onChange={(e) => {
                      const cats = [...data.categories];
                      const nextChallenges = [...challenges];
                      nextChallenges[safeChallengeIdx] = {
                        ...activeChallenge,
                        solutionDescription: e.target.value,
                      };
                      cats[safeCatIdx] = { ...activeCategory, challenges: nextChallenges };
                      onChange({ ...data, categories: cats });
                    }}
                    className={inputClass(
                      activeChallenge.solutionDescription !==
                        (savedChallenge?.solutionDescription ?? "")
                    )}
                  />
                </div>

                {/* 3 Deliverable Pillars */}
                {activeChallenge.pillars && activeChallenge.pillars.length > 0 && (
                  <div className="md:col-span-2 space-y-2 pt-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Deliverable Pillars ({activeChallenge.pillars.length})
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      {activeChallenge.pillars.map((pillar, pIdx) => (
                        <div
                          key={pIdx}
                          className="p-2.5 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-1.5"
                        >
                          <input
                            type="text"
                            value={pillar.label}
                            onChange={(e) => {
                              const cats = [...data.categories];
                              const nextChallenges = [...challenges];
                              const nextPillars = [...activeChallenge.pillars];
                              nextPillars[pIdx] = { ...pillar, label: e.target.value };
                              nextChallenges[safeChallengeIdx] = {
                                ...activeChallenge,
                                pillars: nextPillars,
                              };
                              cats[safeCatIdx] = {
                                ...activeCategory,
                                challenges: nextChallenges,
                              };
                              onChange({ ...data, categories: cats });
                            }}
                            placeholder="Pillar Label"
                            className={`${inputClass(
                              pillar.label !==
                                (savedChallenge?.pillars[pIdx]?.label ?? "")
                            )} font-semibold`}
                          />
                          <input
                            type="text"
                            value={pillar.detail}
                            onChange={(e) => {
                              const cats = [...data.categories];
                              const nextChallenges = [...challenges];
                              const nextPillars = [...activeChallenge.pillars];
                              nextPillars[pIdx] = { ...pillar, detail: e.target.value };
                              nextChallenges[safeChallengeIdx] = {
                                ...activeChallenge,
                                pillars: nextPillars,
                              };
                              cats[safeCatIdx] = {
                                ...activeCategory,
                                challenges: nextChallenges,
                              };
                              onChange({ ...data, categories: cats });
                            }}
                            placeholder="Pillar Detail"
                            className={inputClass(
                              pillar.detail !==
                                (savedChallenge?.pillars[pIdx]?.detail ?? "")
                            )}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    CTA Button Label
                  </label>
                  <input
                    type="text"
                    value={activeChallenge.ctaText}
                    onChange={(e) => {
                      const cats = [...data.categories];
                      const nextChallenges = [...challenges];
                      nextChallenges[safeChallengeIdx] = {
                        ...activeChallenge,
                        ctaText: e.target.value,
                      };
                      cats[safeCatIdx] = { ...activeCategory, challenges: nextChallenges };
                      onChange({ ...data, categories: cats });
                    }}
                    className={inputClass(
                      activeChallenge.ctaText !== (savedChallenge?.ctaText ?? "")
                    )}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    CTA Target Link
                  </label>
                  <input
                    type="text"
                    value={activeChallenge.href}
                    onChange={(e) => {
                      const cats = [...data.categories];
                      const nextChallenges = [...challenges];
                      nextChallenges[safeChallengeIdx] = {
                        ...activeChallenge,
                        href: e.target.value,
                      };
                      cats[safeCatIdx] = { ...activeCategory, challenges: nextChallenges };
                      onChange({ ...data, categories: cats });
                    }}
                    className={`${inputClass(
                      activeChallenge.href !== (savedChallenge?.href ?? "")
                    )} font-mono`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── 3. HOME TESTIMONIALS EDITOR (COMPACT BRAND TABS — NO LONG SCROLL) ── */
export function HomeTestimonialsEditor({
  stories,
  savedStories,
  onChange,
  onOpenLogoPicker,
}: {
  stories: BrandStory[];
  savedStories: BrandStory[];
  onChange: (next: BrandStory[]) => void;
  onOpenLogoPicker: (storyIndex: number, companyName: string) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const safeIdx = Math.min(selectedIdx, Math.max(0, stories.length - 1));
  const activeStory = stories[safeIdx];
  const savedStory = savedStories[safeIdx];

  const handleAddBrand = () => {
    const next = [
      ...stories,
      {
        id: `brand-${Date.now().toString().slice(-4)}`,
        company: "New Client Company",
        shortName: "Client",
        logoSrc: "/media/logos/cloud/aws.svg",
        testimonials: [
          {
            name: "Executive Name",
            role: "VP Partnerships",
            initials: "EN",
            quote: "Enter executive quote here...",
          },
        ],
      },
    ];
    onChange(next);
    setSelectedIdx(next.length - 1);
  };

  return (
    <div className="space-y-3.5">
      {/* Compact Brand Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {stories.map((story, sIdx) => {
            const isSelected = sIdx === safeIdx;
            const isDirty =
              JSON.stringify(story) !== JSON.stringify(savedStories[sIdx]);
            return (
              <button
                key={story.id || sIdx}
                type="button"
                onClick={() => setSelectedIdx(sIdx)}
                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  isSelected
                    ? "bg-[#008BF8]/10 border-[#008BF8] text-[#008BF8]"
                    : isDirty
                    ? "bg-amber-50 border-amber-300 text-amber-900"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-[#F5F7FB]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={story.logoSrc}
                  alt={story.shortName || story.company}
                  className="h-4 w-6 object-contain shrink-0"
                />
                <span>{story.shortName || story.company}</span>
                <span className="text-[10px] opacity-70">
                  ({story.testimonials.length})
                </span>
                {isDirty && !isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleAddBrand}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#008BF8]/10 text-[#008BF8] hover:bg-[#008BF8]/15 transition cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Brand</span>
        </button>
      </div>

      {/* Single Active Brand + Quotes Card */}
      {activeStory ? (
        <div
          className={`p-4 rounded-xl border space-y-3.5 ${
            JSON.stringify(activeStory) !== JSON.stringify(savedStory)
              ? "border-amber-400 bg-amber-50/35 ring-1 ring-amber-300/60"
              : "border-slate-200/85 bg-[#F5F7FB]/55"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pb-3 border-b border-slate-200/70">
            <button
              type="button"
              onClick={() => onOpenLogoPicker(safeIdx, activeStory.company)}
              title="Click to replace brand logo from Media Vault"
              className={`w-28 h-16 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 p-1.5 shrink-0 transition cursor-pointer group ${
                (activeStory.logoSrc || "") !== (savedStory?.logoSrc || "")
                  ? "border-amber-400 bg-amber-50"
                  : "border-slate-300 bg-white hover:border-[#008BF8]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeStory.logoSrc}
                alt={activeStory.company}
                className="max-h-9 max-w-full object-contain"
              />
              <span className="text-[9.5px] font-semibold text-[#008BF8] group-hover:underline">
                Change Logo
              </span>
            </button>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={activeStory.company}
                  onChange={(e) => {
                    const next = [...stories];
                    next[safeIdx] = { ...activeStory, company: e.target.value };
                    onChange(next);
                  }}
                  className={`${inputClass(
                    activeStory.company !== (savedStory?.company ?? "")
                  )} font-bold`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Short Name (admin tab label only; site shows the logo)
                </label>
                <input
                  type="text"
                  value={activeStory.shortName}
                  onChange={(e) => {
                    const next = [...stories];
                    next[safeIdx] = { ...activeStory, shortName: e.target.value };
                    onChange(next);
                  }}
                  className={inputClass(
                    activeStory.shortName !== (savedStory?.shortName ?? "")
                  )}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = stories.filter((_, idx) => idx !== safeIdx);
                onChange(next);
                setSelectedIdx(Math.max(0, safeIdx - 1));
              }}
              className="self-start sm:self-center p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
              title="Remove company testimonials"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2.5">
            {activeStory.testimonials.map((item, qIdx) => {
              const savedItem = savedStory?.testimonials[qIdx];
              const isQuoteDirty =
                JSON.stringify(item) !== JSON.stringify(savedItem);
              return (
                <div
                  key={item.id || qIdx}
                  className={`p-3 rounded-lg bg-white border space-y-2 ${
                    isQuoteDirty ? "border-amber-300" : "border-slate-200/80"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => {
                          const next = [...stories];
                          const quotes = [...activeStory.testimonials];
                          quotes[qIdx] = { ...item, name: e.target.value };
                          next[safeIdx] = { ...activeStory, testimonials: quotes };
                          onChange(next);
                        }}
                        placeholder="Executive Name"
                        className="sm:col-span-5 px-2.5 py-1.5 text-xs font-bold text-[#0F1923] rounded-md border border-slate-200 focus:border-[#008BF8] focus:outline-hidden"
                      />
                      <input
                        type="text"
                        value={item.role}
                        onChange={(e) => {
                          const next = [...stories];
                          const quotes = [...activeStory.testimonials];
                          quotes[qIdx] = { ...item, role: e.target.value };
                          next[safeIdx] = { ...activeStory, testimonials: quotes };
                          onChange(next);
                        }}
                        placeholder="Role / Title"
                        className="sm:col-span-5 px-2.5 py-1.5 text-xs text-slate-700 rounded-md border border-slate-200 focus:border-[#008BF8] focus:outline-hidden"
                      />
                      <input
                        type="text"
                        value={item.initials}
                        onChange={(e) => {
                          const next = [...stories];
                          const quotes = [...activeStory.testimonials];
                          quotes[qIdx] = { ...item, initials: e.target.value };
                          next[safeIdx] = { ...activeStory, testimonials: quotes };
                          onChange(next);
                        }}
                        placeholder="Initials"
                        className="sm:col-span-2 px-2.5 py-1.5 text-xs font-mono text-center text-slate-600 rounded-md border border-slate-200 focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...stories];
                        next[safeIdx] = {
                          ...activeStory,
                          testimonials: activeStory.testimonials.filter(
                            (_, idx) => idx !== qIdx
                          ),
                        };
                        onChange(next);
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
                      title="Delete quote"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <textarea
                    rows={2}
                    value={item.quote}
                    onChange={(e) => {
                      const next = [...stories];
                      const quotes = [...activeStory.testimonials];
                      quotes[qIdx] = { ...item, quote: e.target.value };
                      next[safeIdx] = { ...activeStory, testimonials: quotes };
                      onChange(next);
                    }}
                    placeholder="Testimonial quote..."
                    className="w-full px-2.5 py-1.5 text-xs text-slate-700 rounded-md border border-slate-200 focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                  />
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => {
                const next = [...stories];
                next[safeIdx] = {
                  ...activeStory,
                  testimonials: [
                    ...activeStory.testimonials,
                    {
                      name: "New Executive",
                      role: `Leader, ${activeStory.shortName || activeStory.company}`,
                      initials: "NE",
                      quote: "Enter testimonial quote...",
                    },
                  ],
                };
                onChange(next);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-white border border-slate-200 text-[#008BF8] hover:border-[#008BF8] transition cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Quote for {activeStory.shortName || activeStory.company}</span>
            </button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic">
          No brand testimonials yet. Click Add Brand above.
        </p>
      )}
    </div>
  );
}

/* ── 4. HOME STOREFRONT EDITOR (MAPPED TO home_storefront) ── */
export function HomeStorefrontEditor({
  data,
  saved,
  onChange,
  onOpenQuoteLogoPicker,
}: {
  data: HomeStorefrontData;
  saved: HomeStorefrontData | null;
  onChange: (next: HomeStorefrontData) => void;
  onOpenQuoteLogoPicker: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Storefront Headline
          </label>
          <input
            type="text"
            value={data.headline}
            onChange={(e) => onChange({ ...data, headline: e.target.value })}
            className={`${inputClass(data.headline !== (saved?.headline ?? ""))} font-bold text-sm`}
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Storefront Description
          </label>
          <textarea
            rows={2}
            value={data.description}
            onChange={(e) => onChange({ ...data, description: e.target.value })}
            className={inputClass(data.description !== (saved?.description ?? ""))}
          />
        </div>
      </div>

      {/* 3 Storefront Bulletins */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="block text-xs font-semibold text-slate-700">
          Storefront Pillars ({data.bulletins.length})
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {data.bulletins.map((b, idx) => (
            <div
              key={b.num || idx}
              className="p-3 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-2"
            >
              <span className="text-[10.5px] font-mono font-bold text-[#008BF8]">
                #{b.num}
              </span>
              <input
                type="text"
                value={b.title}
                onChange={(e) => {
                  const next = [...data.bulletins];
                  next[idx] = { ...b, title: e.target.value };
                  onChange({ ...data, bulletins: next });
                }}
                className={`${inputClass(
                  b.title !== (saved?.bulletins[idx]?.title ?? "")
                )} font-semibold`}
              />
              <textarea
                rows={2}
                value={b.description}
                onChange={(e) => {
                  const next = [...data.bulletins];
                  next[idx] = { ...b, description: e.target.value };
                  onChange({ ...data, bulletins: next });
                }}
                className={inputClass(
                  b.description !== (saved?.bulletins[idx]?.description ?? "")
                )}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Endorsement Quote Card + Clickable Quote Logo */}
      <div className="p-4 rounded-xl bg-[#F5F7FB]/70 border border-slate-200/80 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            type="button"
            onClick={onOpenQuoteLogoPicker}
            className={`w-28 h-14 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-0.5 p-1.5 shrink-0 cursor-pointer transition ${
              data.quoteLogo !== (saved?.quoteLogo ?? "")
                ? "border-amber-400 bg-amber-50"
                : "border-slate-300 bg-white hover:border-[#008BF8]"
            }`}
            title="Click to replace quote logo from Media Vault"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.quoteLogo}
              alt="Partner Logo"
              className="max-h-7 max-w-full object-contain"
            />
            <span className="text-[9.5px] font-semibold text-[#008BF8]">
              Change Logo
            </span>
          </button>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={data.quoteAuthor}
              onChange={(e) => onChange({ ...data, quoteAuthor: e.target.value })}
              placeholder="Quote Author"
              className={`${inputClass(
                data.quoteAuthor !== (saved?.quoteAuthor ?? "")
              )} font-semibold`}
            />
            <input
              type="text"
              value={data.quoteRole}
              onChange={(e) => onChange({ ...data, quoteRole: e.target.value })}
              placeholder="Author Role"
              className={inputClass(data.quoteRole !== (saved?.quoteRole ?? ""))}
            />
            <input
              type="text"
              value={data.quoteInitials}
              onChange={(e) => onChange({ ...data, quoteInitials: e.target.value })}
              placeholder="Initials"
              className={`${inputClass(
                data.quoteInitials !== (saved?.quoteInitials ?? "")
              )} font-mono`}
            />
          </div>
        </div>

        <textarea
          rows={2}
          value={data.quoteText}
          onChange={(e) => onChange({ ...data, quoteText: e.target.value })}
          placeholder="Endorsement quote..."
          className={inputClass(data.quoteText !== (saved?.quoteText ?? ""))}
        />
      </div>

      {/* Storefront Primary & Secondary CTAs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Primary CTA Label
          </label>
          <input
            type="text"
            value={data.primaryCtaText}
            onChange={(e) => onChange({ ...data, primaryCtaText: e.target.value })}
            className={inputClass(
              data.primaryCtaText !== (saved?.primaryCtaText ?? "")
            )}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Primary CTA Link
          </label>
          <input
            type="text"
            value={data.primaryCtaLink}
            onChange={(e) => onChange({ ...data, primaryCtaLink: e.target.value })}
            className={`${inputClass(
              data.primaryCtaLink !== (saved?.primaryCtaLink ?? "")
            )} font-mono`}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Secondary CTA Label
          </label>
          <input
            type="text"
            value={data.secondaryCtaText}
            onChange={(e) => onChange({ ...data, secondaryCtaText: e.target.value })}
            className={inputClass(
              data.secondaryCtaText !== (saved?.secondaryCtaText ?? "")
            )}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Secondary CTA Link
          </label>
          <input
            type="text"
            value={data.secondaryCtaLink}
            onChange={(e) => onChange({ ...data, secondaryCtaLink: e.target.value })}
            className={`${inputClass(
              data.secondaryCtaLink !== (saved?.secondaryCtaLink ?? "")
            )} font-mono`}
          />
        </div>
      </div>
    </div>
  );
}

/* ── 5. HOME FINAL CTA EDITOR (MAPPED TO final_cta) ── */
export function HomeFinalCtaEditor({
  data,
  saved,
  onChange,
  onSave,
  saving = false,
}: {
  data: FinalCTAData;
  saved: FinalCTAData | null;
  onChange: (next: FinalCTAData) => void;
  onSave?: () => void;
  saving?: boolean;
}) {
  const isDirty = JSON.stringify(data) !== JSON.stringify(saved);
  return (
    <section
      id="cms-final-cta"
      className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
        isDirty
          ? "border-amber-400 ring-2 ring-amber-400/20"
          : "border-slate-200/85"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-[#0F1923]">Closing Final CTA</h2>
          {isDirty && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Edited · Unsaved
            </span>
          )}
        </div>
        {isDirty && onSave && (
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Save className="w-3 h-3 shrink-0" />
            <span>{saving ? "Saving..." : "Save Section"}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Final CTA Headline
          </label>
          <input
            type="text"
            value={data.headline}
            onChange={(e) => onChange({ ...data, headline: e.target.value })}
            className={`${inputClass(data.headline !== (saved?.headline ?? ""))} font-bold text-sm`}
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Final CTA Subtitle
          </label>
          <textarea
            rows={2}
            value={data.subtitle}
            onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
            className={inputClass(data.subtitle !== (saved?.subtitle ?? ""))}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Primary CTA Label
          </label>
          <input
            type="text"
            value={data.primaryCtaText}
            onChange={(e) => onChange({ ...data, primaryCtaText: e.target.value })}
            className={inputClass(
              data.primaryCtaText !== (saved?.primaryCtaText ?? "")
            )}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Primary CTA Link
          </label>
          <input
            type="text"
            value={data.primaryCtaLink}
            onChange={(e) => onChange({ ...data, primaryCtaLink: e.target.value })}
            className={`${inputClass(
              data.primaryCtaLink !== (saved?.primaryCtaLink ?? "")
            )} font-mono`}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Secondary CTA Label
          </label>
          <input
            type="text"
            value={data.secondaryCtaText}
            onChange={(e) => onChange({ ...data, secondaryCtaText: e.target.value })}
            className={inputClass(
              data.secondaryCtaText !== (saved?.secondaryCtaText ?? "")
            )}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Secondary CTA Link
          </label>
          <input
            type="text"
            value={data.secondaryCtaLink}
            onChange={(e) => onChange({ ...data, secondaryCtaLink: e.target.value })}
            className={`${inputClass(
              data.secondaryCtaLink !== (saved?.secondaryCtaLink ?? "")
            )} font-mono`}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Contact Email
          </label>
          <input
            type="text"
            value={data.email}
            onChange={(e) => onChange({ ...data, email: e.target.value })}
            className={inputClass(data.email !== (saved?.email ?? ""))}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Contact Phone
          </label>
          <input
            type="text"
            value={data.phone}
            onChange={(e) => onChange({ ...data, phone: e.target.value })}
            className={inputClass(data.phone !== (saved?.phone ?? ""))}
          />
        </div>
      </div>
    </section>
  );
}
