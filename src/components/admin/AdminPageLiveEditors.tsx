"use client";

import { useState } from "react";
import { Image as ImageIcon, Plus, RotateCcw, Save, Trash2, X } from "lucide-react";
import type { AboutPageData, CompanyStar } from "@/types/about";
import type { PartnerDossier } from "@/components/partners/partnersData";
import type { BrandStory } from "@/components/ExecutiveTestimonials";
import type { ProgramItem } from "@/components/solutions/GrowthProgramsClient";
import type { ServiceItem } from "@/components/solutions/FractionalOperatorsClient";
import type { SystemItem } from "@/components/solutions/SystemsOpsClient";
import type { PageSectionItem } from "@/types/admin";
import {
  DEFAULT_PARTNERS_PAGE_COPY,
  DEFAULT_STOREFRONT_CTA,
  DEFAULT_STOREFRONT_JOURNEY_HEADLINE,
  DEFAULT_STOREFRONT_JOURNEY_PHASES,
  DEFAULT_STOREFRONT_JOURNEY_SUBTITLE,
  type ClosingCtaBlock,
  type StorefrontPhaseItem,
} from "@/lib/livePageDefaults";

export interface StorefrontLogoItem {
  name: string;
  src: string;
}

export interface SolutionsGlobalData {
  growthPrograms?: {
    heroPills?: string[];
    suiteHeadline?: string;
    suiteSubtitle?: string;
    closingCta?: ClosingCtaBlock;
    programs: Record<"ignite" | "supernova" | "novax", ProgramItem>;
  };
  fractionalOperators?: {
    suiteHeadline?: string;
    suiteSubtitle?: string;
    closingCta?: ClosingCtaBlock;
    services: Record<"pdmaas" | "pmmaas" | "palaas", ServiceItem>;
  };
  systemsOps?: {
    suiteHeadline?: string;
    suiteSubtitle?: string;
    closingCta?: ClosingCtaBlock;
    systems: Record<"prmaas" | "pcmaas", SystemItem>;
  };
  storefront?: {
    ecosystemHeading?: string;
    ecosystemSubtitle?: string;
    row1Logos: StorefrontLogoItem[];
    row2Logos: StorefrontLogoItem[];
    journeyHeadline?: string;
    journeySubtitle?: string;
    journeyPhases?: StorefrontPhaseItem[];
    testimonialsHeading?: string;
    testimonialsSubheading?: string;
    stories: BrandStory[];
    closingCta?: ClosingCtaBlock;
  };
}

export interface PartnersRegistryData {
  dossiers: PartnerDossier[];
  pageCopy?: Partial<typeof DEFAULT_PARTNERS_PAGE_COPY>;
}

const inputClass = (dirty: boolean) =>
  `w-full px-3 py-2 text-xs rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition ${
    dirty
      ? "border-amber-400 bg-amber-50/45 ring-1 ring-amber-300/70"
      : "border-slate-200 bg-white hover:border-slate-300"
  }`;

/* ── SHARED REUSABLE UI HELPERS ── */
function InlineSectionSaveButton({
  dirty,
  saving,
  onSave,
}: {
  dirty: boolean;
  saving?: boolean;
  onSave?: () => void;
}) {
  if (!dirty || !onSave) return null;
  return (
    <button
      type="button"
      onClick={onSave}
      disabled={saving}
      className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
    >
      <Save className="w-3 h-3 shrink-0" />
      <span>{saving ? "Saving..." : "Save Section"}</span>
    </button>
  );
}

function BulletListEditor({
  label,
  bullets,
  addLabel = "Add Bullet",
  onChange,
}: {
  label: string;
  bullets: string[];
  addLabel?: string;
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-slate-600">
          {label} ({bullets.length})
        </span>
        <button
          type="button"
          onClick={() => onChange([...bullets, "New item detail..."])}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#008BF8] hover:underline cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          <span>{addLabel}</span>
        </button>
      </div>
      <div className="space-y-1.5">
        {bullets.map((b, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <span className="w-4 text-[10.5px] text-slate-400 text-center shrink-0">
              {idx + 1}.
            </span>
            <input
              type="text"
              value={b}
              onChange={(e) => {
                const next = [...bullets];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className={inputClass(false)}
            />
            <button
              type="button"
              onClick={() => onChange(bullets.filter((_, i) => i !== idx))}
              className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
              title="Remove item"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {bullets.length === 0 && (
          <p className="text-[11px] text-slate-400 italic">No bullets yet.</p>
        )}
      </div>
    </div>
  );
}

function ClosingCtaEditorFields({
  value,
  saved,
  onChange,
}: {
  value: ClosingCtaBlock;
  saved?: Partial<ClosingCtaBlock>;
  onChange: (next: ClosingCtaBlock) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <div className="md:col-span-2">
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          Closing CTA Headline
        </label>
        <input
          type="text"
          value={value.headline}
          onChange={(e) => onChange({ ...value, headline: e.target.value })}
          className={`${inputClass(
            saved?.headline !== undefined && value.headline !== saved.headline
          )} font-bold`}
        />
      </div>
      <div className="md:col-span-2">
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          Closing CTA Subtitle
        </label>
        <textarea
          rows={2}
          value={value.subtitle}
          onChange={(e) => onChange({ ...value, subtitle: e.target.value })}
          className={inputClass(
            saved?.subtitle !== undefined && value.subtitle !== saved.subtitle
          )}
        />
      </div>
      <div>
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          Primary Button Label
        </label>
        <input
          type="text"
          value={value.primaryCtaText}
          onChange={(e) => onChange({ ...value, primaryCtaText: e.target.value })}
          className={inputClass(
            saved?.primaryCtaText !== undefined &&
              value.primaryCtaText !== saved.primaryCtaText
          )}
        />
      </div>
      <div>
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          Primary Button Link
        </label>
        <input
          type="text"
          value={value.primaryCtaLink}
          onChange={(e) => onChange({ ...value, primaryCtaLink: e.target.value })}
          className={`${inputClass(
            saved?.primaryCtaLink !== undefined &&
              value.primaryCtaLink !== saved.primaryCtaLink
          )} font-mono`}
        />
      </div>
      <div>
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          Secondary Button Label
        </label>
        <input
          type="text"
          value={value.secondaryCtaText}
          onChange={(e) => onChange({ ...value, secondaryCtaText: e.target.value })}
          className={inputClass(
            saved?.secondaryCtaText !== undefined &&
              value.secondaryCtaText !== saved.secondaryCtaText
          )}
        />
      </div>
      <div>
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          Secondary Button Link
        </label>
        <input
          type="text"
          value={value.secondaryCtaLink}
          onChange={(e) => onChange({ ...value, secondaryCtaLink: e.target.value })}
          className={`${inputClass(
            saved?.secondaryCtaLink !== undefined &&
              value.secondaryCtaLink !== saved.secondaryCtaLink
          )} font-mono`}
        />
      </div>
      <div>
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          Contact Email
        </label>
        <input
          type="text"
          value={value.email}
          onChange={(e) => onChange({ ...value, email: e.target.value })}
          className={inputClass(
            saved?.email !== undefined && value.email !== saved.email
          )}
        />
      </div>
      <div>
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          Contact Phone
        </label>
        <input
          type="text"
          value={value.phone}
          onChange={(e) => onChange({ ...value, phone: e.target.value })}
          className={inputClass(
            saved?.phone !== undefined && value.phone !== saved.phone
          )}
        />
      </div>
    </div>
  );
}

function ClickableLogoTiles({
  title,
  logos,
  savedLogos,
  onPickLogo,
  onRemoveLogo,
  onAddLogo,
  onResetLogos,
}: {
  title: string;
  logos: { name: string; src: string }[];
  savedLogos?: { name: string; src: string }[];
  onPickLogo: (index: number) => void;
  onRemoveLogo: (index: number) => void;
  onAddLogo: () => void;
  onResetLogos?: () => void;
}) {
  const isDirty = savedLogos
    ? JSON.stringify(logos) !== JSON.stringify(savedLogos)
    : false;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-slate-700">
          {title} (Click any logo to replace from Media Vault)
        </label>
        {onResetLogos && isDirty && (
          <button
            type="button"
            onClick={onResetLogos}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#008BF8] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Revert logos</span>
          </button>
        )}
      </div>

      <div
        className={`p-3.5 rounded-xl border-2 border-dashed ${
          isDirty ? "border-amber-400 bg-amber-50/45" : "border-slate-300 bg-[#F5F7FB]/70"
        }`}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
          {logos.map((logo, idx) => (
            <div
              key={`${logo.name}-${idx}`}
              className="relative group rounded-lg bg-white border border-slate-200/90 hover:border-[#008BF8] transition overflow-hidden"
            >
              <button
                type="button"
                onClick={() => onPickLogo(idx)}
                className="w-full p-2.5 text-left flex flex-col items-center gap-1.5 cursor-pointer"
                title="Click to replace logo from Media Vault"
              >
                <div className="h-10 w-full flex items-center justify-center bg-[#F5F7FB] rounded-md p-1.5">
                  {logo.src ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={logo.src}
                      alt={logo.name}
                      className="max-h-7 max-w-full object-contain"
                    />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-slate-300" />
                  )}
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
                onClick={() => onRemoveLogo(idx)}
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
            onClick={onAddLogo}
            className="min-h-[92px] rounded-lg border-2 border-dashed border-slate-300 hover:border-[#008BF8] bg-white/70 hover:bg-[#008BF8]/5 flex flex-col items-center justify-center gap-1 text-slate-500 hover:text-[#008BF8] transition cursor-pointer p-2"
          >
            <Plus className="w-4 h-4" />
            <span className="text-[11px] font-semibold">Add Logo</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── 1. ABOUT US LIVE EDITOR (FULL 1-TO-1 WITH /about + MEMBERS ADD/EDIT/DELETE) ── */
export function AboutPageLiveEditor({
  data,
  saved,
  onChange,
  onSaveSlice,
  savingSectionKey,
  onOpenImagePicker,
}: {
  data: AboutPageData;
  saved: AboutPageData | null;
  onChange: (next: AboutPageData) => void;
  onSaveSlice?: (
    slice: "journey" | "founder" | "team" | "clients" | "philosophy"
  ) => void;
  savingSectionKey?: string | null;
  onOpenImagePicker: (
    target:
      | { kind: "about-founder" }
      | { kind: "about-team-member"; memberIndex: number; memberName: string }
      | { kind: "about-client-logo"; clientIndex: number | null }
      | { kind: "about-philosophy-avatar" }
  ) => void;
}) {
  const [activeMemberIdx, setActiveMemberIdx] = useState(0);
  const stars = data.team?.stars || [];
  const safeMemberIdx = Math.min(activeMemberIdx, Math.max(0, stars.length - 1));
  const activeMember = stars[safeMemberIdx];
  const savedMember = saved?.team?.stars?.[safeMemberIdx];

  const handleAddMember = () => {
    const newMember: CompanyStar = {
      id: `member-${Date.now().toString(36)}`,
      name: "New Operator",
      role: "PARTNER DEVELOPMENT LEAD",
      bottomLine1: "PARTNER",
      bottomLine2: "LEAD",
      region: "Global",
      shortTag: "GLOBAL",
      initials: "NO",
      badgeColor: stars.length % 2 === 0 ? "sky" : "pink",
      bio: "Describe this team member's cloud marketplace expertise and execution focus.",
    };
    const nextStars = [...stars, newMember];
    onChange({ ...data, team: { ...data.team, stars: nextStars } });
    setActiveMemberIdx(nextStars.length - 1);
  };

  const handleDeleteMember = (idx: number) => {
    if (stars.length <= 1) return;
    const nextStars = stars.filter((_, i) => i !== idx);
    onChange({ ...data, team: { ...data.team, stars: nextStars } });
    setActiveMemberIdx(Math.max(0, idx - 1));
  };

  const patchMember = (patch: Partial<CompanyStar>) => {
    const nextStars = stars.map((m, i) =>
      i === safeMemberIdx ? { ...m, ...patch } : m
    );
    onChange({ ...data, team: { ...data.team, stars: nextStars } });
  };

  return (
    <div className="space-y-4">
      {/* Section 1: SaaSNova Story / Journey */}
      <section
        id="cms-section-about-journey"
        className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
          JSON.stringify(data.journey) !== JSON.stringify(saved?.journey)
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <h3 className="text-sm font-bold text-[#0F1923]">
            1. The SaaSNova Story (Journey Timeline · {data.journey.stages.length} Stages)
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...data,
                  journey: {
                    ...data.journey,
                    stages: [
                      ...data.journey.stages,
                      {
                        badge: "Next Stage",
                        title: "New Milestone Title",
                        body: "Narrative copy explaining this phase of SaaSNova's execution...",
                        highlight: "highlighted conclusion phrase.",
                      },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-[#008BF8]/10 text-[#008BF8] hover:bg-[#008BF8]/15 text-[11px] font-semibold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Stage</span>
            </button>
            <InlineSectionSaveButton
              dirty={JSON.stringify(data.journey) !== JSON.stringify(saved?.journey)}
              saving={savingSectionKey === "about-journey"}
              onSave={onSaveSlice ? () => onSaveSlice("journey") : undefined}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Headline
            </label>
            <input
              type="text"
              value={data.journey.headline}
              onChange={(e) =>
                onChange({
                  ...data,
                  journey: { ...data.journey, headline: e.target.value },
                })
              }
              className={`${inputClass(
                data.journey.headline !== (saved?.journey.headline ?? "")
              )} font-bold`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subheadline
            </label>
            <input
              type="text"
              value={data.journey.subheadline}
              onChange={(e) =>
                onChange({
                  ...data,
                  journey: { ...data.journey, subheadline: e.target.value },
                })
              }
              className={inputClass(
                data.journey.subheadline !== (saved?.journey.subheadline ?? "")
              )}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Narrative
            </label>
            <textarea
              rows={2}
              value={data.journey.narrative}
              onChange={(e) =>
                onChange({
                  ...data,
                  journey: { ...data.journey, narrative: e.target.value },
                })
              }
              className={inputClass(
                data.journey.narrative !== (saved?.journey.narrative ?? "")
              )}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {data.journey.stages.map((stage, sIdx) => (
            <div
              key={sIdx}
              className="p-3 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-2"
            >
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={stage.badge}
                  onChange={(e) => {
                    const stages = [...data.journey.stages];
                    stages[sIdx] = { ...stage, badge: e.target.value };
                    onChange({ ...data, journey: { ...data.journey, stages } });
                  }}
                  placeholder="Badge"
                  className="text-[10.5px] font-mono font-bold text-[#008BF8] bg-white px-2 py-1 rounded border border-slate-200 flex-1"
                />
                {data.journey.stages.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        journey: {
                          ...data.journey,
                          stages: data.journey.stages.filter((_, i) => i !== sIdx),
                        },
                      })
                    }
                    className="p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                    title="Delete stage"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <input
                type="text"
                value={stage.title}
                onChange={(e) => {
                  const stages = [...data.journey.stages];
                  stages[sIdx] = { ...stage, title: e.target.value };
                  onChange({ ...data, journey: { ...data.journey, stages } });
                }}
                placeholder="Stage Title"
                className={`${inputClass(
                  stage.title !== (saved?.journey.stages[sIdx]?.title ?? "")
                )} font-semibold`}
              />
              <textarea
                rows={3}
                value={stage.body}
                onChange={(e) => {
                  const stages = [...data.journey.stages];
                  stages[sIdx] = { ...stage, body: e.target.value };
                  onChange({ ...data, journey: { ...data.journey, stages } });
                }}
                placeholder="Stage body narrative"
                className={inputClass(
                  stage.body !== (saved?.journey.stages[sIdx]?.body ?? "")
                )}
              />
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                  Bold Ending Highlight
                </label>
                <input
                  type="text"
                  value={stage.highlight}
                  onChange={(e) => {
                    const stages = [...data.journey.stages];
                    stages[sIdx] = { ...stage, highlight: e.target.value };
                    onChange({ ...data, journey: { ...data.journey, stages } });
                  }}
                  placeholder="Bold ending phrase"
                  className={`${inputClass(
                    stage.highlight !== (saved?.journey.stages[sIdx]?.highlight ?? "")
                  )} font-semibold`}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Founder Profile (All 10 Fields + Portrait Picker) */}
      <section
        id="cms-section-about-founder"
        className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
          JSON.stringify(data.founder) !== JSON.stringify(saved?.founder)
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-[#0F1923]">
              2. Founder &amp; CEO Spotlight ({data.founder.name})
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[#008BF8]/10 text-[#008BF8]">
              <ImageIcon className="w-3 h-3" />
              Has Live Portrait
            </span>
          </div>
          <InlineSectionSaveButton
            dirty={JSON.stringify(data.founder) !== JSON.stringify(saved?.founder)}
            saving={savingSectionKey === "about-founder"}
            onSave={onSaveSlice ? () => onSaveSlice("founder") : undefined}
          />
        </div>

        <button
          type="button"
          onClick={() => onOpenImagePicker({ kind: "about-founder" })}
          className={`w-full p-3.5 rounded-xl border-2 border-dashed text-left transition cursor-pointer flex items-center gap-4 group ${
            data.founder.avatar !== (saved?.founder.avatar ?? "")
              ? "border-amber-400 bg-amber-50/45"
              : "border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] hover:bg-[#008BF8]/4"
          }`}
        >
          <div className="w-20 h-20 rounded-xl border border-slate-200 bg-[#070D1E] overflow-hidden flex items-center justify-center shrink-0">
            {data.founder.avatar ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={data.founder.avatar}
                alt={data.founder.name}
                className="w-full h-full object-contain p-1"
              />
            ) : (
              <ImageIcon className="w-6 h-6 text-slate-400" />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-[#0F1923] group-hover:text-[#008BF8]">
                Founder Portrait ({data.founder.name})
              </span>
              <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[#008BF8]">
                Pick from Media Vault
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 truncate">
              {data.founder.avatar}
            </p>
          </div>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Name
            </label>
            <input
              type="text"
              value={data.founder.name}
              onChange={(e) =>
                onChange({ ...data, founder: { ...data.founder, name: e.target.value } })
              }
              className={inputClass(data.founder.name !== (saved?.founder.name ?? ""))}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Role
            </label>
            <input
              type="text"
              value={data.founder.role}
              onChange={(e) =>
                onChange({ ...data, founder: { ...data.founder, role: e.target.value } })
              }
              className={inputClass(data.founder.role !== (saved?.founder.role ?? ""))}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Portrait Byline
            </label>
            <input
              type="text"
              value={data.founder.byline}
              onChange={(e) =>
                onChange({ ...data, founder: { ...data.founder, byline: e.target.value } })
              }
              className={inputClass(data.founder.byline !== (saved?.founder.byline ?? ""))}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Section Headline
            </label>
            <input
              type="text"
              value={data.founder.headline}
              onChange={(e) =>
                onChange({
                  ...data,
                  founder: { ...data.founder, headline: e.target.value },
                })
              }
              className={inputClass(
                data.founder.headline !== (saved?.founder.headline ?? "")
              )}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Section Subtitle
            </label>
            <input
              type="text"
              value={data.founder.subtitle}
              onChange={(e) =>
                onChange({
                  ...data,
                  founder: { ...data.founder, subtitle: e.target.value },
                })
              }
              className={inputClass(
                data.founder.subtitle !== (saved?.founder.subtitle ?? "")
              )}
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Founder Quote
            </label>
            <textarea
              rows={2}
              value={data.founder.quote}
              onChange={(e) =>
                onChange({ ...data, founder: { ...data.founder, quote: e.target.value } })
              }
              className={inputClass(data.founder.quote !== (saved?.founder.quote ?? ""))}
            />
          </div>

          <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-2">
              <input
                type="text"
                value={data.founder.experienceTitle}
                onChange={(e) =>
                  onChange({
                    ...data,
                    founder: { ...data.founder, experienceTitle: e.target.value },
                  })
                }
                placeholder="Left Pillar Title"
                className={`${inputClass(
                  data.founder.experienceTitle !== (saved?.founder.experienceTitle ?? "")
                )} font-bold`}
              />
              <textarea
                rows={2}
                value={data.founder.experienceBody}
                onChange={(e) =>
                  onChange({
                    ...data,
                    founder: { ...data.founder, experienceBody: e.target.value },
                  })
                }
                placeholder="Left Pillar Copy"
                className={inputClass(
                  data.founder.experienceBody !== (saved?.founder.experienceBody ?? "")
                )}
              />
            </div>

            <div className="p-3 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-2">
              <input
                type="text"
                value={data.founder.philosophyTitle}
                onChange={(e) =>
                  onChange({
                    ...data,
                    founder: { ...data.founder, philosophyTitle: e.target.value },
                  })
                }
                placeholder="Right Pillar Title"
                className={`${inputClass(
                  data.founder.philosophyTitle !== (saved?.founder.philosophyTitle ?? "")
                )} font-bold`}
              />
              <textarea
                rows={2}
                value={data.founder.philosophyBody}
                onChange={(e) =>
                  onChange({
                    ...data,
                    founder: { ...data.founder, philosophyBody: e.target.value },
                  })
                }
                placeholder="Right Pillar Copy"
                className={inputClass(
                  data.founder.philosophyBody !== (saved?.founder.philosophyBody ?? "")
                )}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Operating Bench Team (Add / Edit / Delete Members + Portraits) */}
      <section
        id="cms-section-about-team"
        className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
          JSON.stringify(data.team) !== JSON.stringify(saved?.team)
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-[#0F1923]">
              3. Operating Bench ({stars.length} Members)
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[#008BF8]/10 text-[#008BF8]">
              <ImageIcon className="w-3 h-3" />
              Add / Edit / Delete Members
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddMember}
              className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-[#008BF8] hover:bg-[#0077D6] text-white text-[11px] font-semibold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Member</span>
            </button>
            <InlineSectionSaveButton
              dirty={JSON.stringify(data.team) !== JSON.stringify(saved?.team)}
              saving={savingSectionKey === "about-team"}
              onSave={onSaveSlice ? () => onSaveSlice("team") : undefined}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={data.team.headline}
            onChange={(e) =>
              onChange({ ...data, team: { ...data.team, headline: e.target.value } })
            }
            placeholder="Team Headline"
            className={`${inputClass(
              data.team.headline !== (saved?.team.headline ?? "")
            )} font-bold`}
          />
          <input
            type="text"
            value={data.team.subtitle}
            onChange={(e) =>
              onChange({ ...data, team: { ...data.team, subtitle: e.target.value } })
            }
            placeholder="Team Subtitle"
            className={inputClass(
              data.team.subtitle !== (saved?.team.subtitle ?? "")
            )}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {stars.map((member, idx) => (
            <button
              key={member.id || idx}
              type="button"
              onClick={() => setActiveMemberIdx(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
                idx === safeMemberIdx
                  ? "bg-[#0F1923] text-white border-[#0F1923]"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-[#F5F7FB]"
              }`}
            >
              <span>{member.name}</span>
              <span className="text-[10px] opacity-75">· {member.shortTag}</span>
            </button>
          ))}
        </div>

        {activeMember && (
          <div className="p-4 rounded-xl border border-slate-200/80 bg-[#F5F7FB]/50 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenImagePicker({
                      kind: "about-team-member",
                      memberIndex: safeMemberIdx,
                      memberName: activeMember.name,
                    })
                  }
                  className="p-2.5 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-[#008BF8] flex items-center gap-3 cursor-pointer shrink-0"
                >
                  <div className="w-12 h-12 rounded-full border border-slate-200 bg-[#F5F7FB] overflow-hidden flex items-center justify-center font-black text-slate-700">
                    {activeMember.image ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={activeMember.image}
                        alt={activeMember.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      activeMember.initials
                    )}
                  </div>
                  <div className="text-left">
                    <span className="text-[11px] font-bold text-[#0F1923] block">
                      {activeMember.image ? "Portrait Set" : "Initials Avatar"}
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#008BF8]">
                      Pick Portrait from Vault
                    </span>
                  </div>
                </button>

                {activeMember.image && (
                  <button
                    type="button"
                    onClick={() => patchMember({ image: undefined })}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-600 hover:text-rose-600 cursor-pointer"
                  >
                    Use Initials
                  </button>
                )}
              </div>

              {stars.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeleteMember(safeMemberIdx)}
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Member</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                  Member Name
                </label>
                <input
                  type="text"
                  value={activeMember.name}
                  onChange={(e) => patchMember({ name: e.target.value })}
                  className={`${inputClass(
                    activeMember.name !== (savedMember?.name ?? "")
                  )} font-bold`}
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                  Role Title
                </label>
                <input
                  type="text"
                  value={activeMember.role}
                  onChange={(e) => patchMember({ role: e.target.value })}
                  className={inputClass(activeMember.role !== (savedMember?.role ?? ""))}
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                  Region Pill
                </label>
                <input
                  type="text"
                  value={activeMember.region}
                  onChange={(e) => patchMember({ region: e.target.value })}
                  className={inputClass(
                    activeMember.region !== (savedMember?.region ?? "")
                  )}
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                  Initials
                </label>
                <input
                  type="text"
                  value={activeMember.initials}
                  onChange={(e) => patchMember({ initials: e.target.value })}
                  className={`${inputClass(
                    activeMember.initials !== (savedMember?.initials ?? "")
                  )} font-mono`}
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                  Collapsed Line 1
                </label>
                <input
                  type="text"
                  value={activeMember.bottomLine1}
                  onChange={(e) => patchMember({ bottomLine1: e.target.value })}
                  className={inputClass(
                    activeMember.bottomLine1 !== (savedMember?.bottomLine1 ?? "")
                  )}
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                  Collapsed Line 2
                </label>
                <input
                  type="text"
                  value={activeMember.bottomLine2}
                  onChange={(e) => patchMember({ bottomLine2: e.target.value })}
                  className={inputClass(
                    activeMember.bottomLine2 !== (savedMember?.bottomLine2 ?? "")
                  )}
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                  Short Tag
                </label>
                <input
                  type="text"
                  value={activeMember.shortTag}
                  onChange={(e) => patchMember({ shortTag: e.target.value })}
                  className={inputClass(
                    activeMember.shortTag !== (savedMember?.shortTag ?? "")
                  )}
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                  Badge Accent
                </label>
                <select
                  value={activeMember.badgeColor}
                  onChange={(e) =>
                    patchMember({ badgeColor: e.target.value as "sky" | "pink" })
                  }
                  className={inputClass(
                    activeMember.badgeColor !== (savedMember?.badgeColor ?? "sky")
                  )}
                >
                  <option value="sky">Sky Blue</option>
                  <option value="pink">Pink Accent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                Operator Bio
              </label>
              <textarea
                rows={2}
                value={activeMember.bio}
                onChange={(e) => patchMember({ bio: e.target.value })}
                className={inputClass(activeMember.bio !== (savedMember?.bio ?? ""))}
              />
            </div>
          </div>
        )}
      </section>

      {/* Section 4: About Clients Logo Grid + Stats */}
      <section
        id="cms-section-about-clients"
        className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
          JSON.stringify(data.clients) !== JSON.stringify(saved?.clients)
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-[#0F1923]">
              4. 100+ ISVs Activated (Client Logos &amp; Stats)
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[#008BF8]/10 text-[#008BF8]">
              <ImageIcon className="w-3 h-3" />
              {data.clients.items.length} Logos · {data.clients.stats.length} Stats
            </span>
          </div>
          <InlineSectionSaveButton
            dirty={JSON.stringify(data.clients) !== JSON.stringify(saved?.clients)}
            saving={savingSectionKey === "about-clients"}
            onSave={onSaveSlice ? () => onSaveSlice("clients") : undefined}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={data.clients.headline}
            onChange={(e) =>
              onChange({
                ...data,
                clients: { ...data.clients, headline: e.target.value },
              })
            }
            placeholder="Clients Headline"
            className={`${inputClass(
              data.clients.headline !== (saved?.clients.headline ?? "")
            )} font-bold`}
          />
          <input
            type="text"
            value={data.clients.subtitle}
            onChange={(e) =>
              onChange({
                ...data,
                clients: { ...data.clients, subtitle: e.target.value },
              })
            }
            placeholder="Clients Subtitle"
            className={inputClass(
              data.clients.subtitle !== (saved?.clients.subtitle ?? "")
            )}
          />
          <input
            type="text"
            value={data.clients.moreBadgeTitle}
            onChange={(e) =>
              onChange({
                ...data,
                clients: { ...data.clients, moreBadgeTitle: e.target.value },
              })
            }
            placeholder="More Badge Title (e.g. + 80 More)"
            className={inputClass(
              data.clients.moreBadgeTitle !== (saved?.clients.moreBadgeTitle ?? "")
            )}
          />
          <input
            type="text"
            value={data.clients.moreBadgeSubtitle}
            onChange={(e) =>
              onChange({
                ...data,
                clients: { ...data.clients, moreBadgeSubtitle: e.target.value },
              })
            }
            placeholder="More Badge Subtitle"
            className={inputClass(
              data.clients.moreBadgeSubtitle !==
                (saved?.clients.moreBadgeSubtitle ?? "")
            )}
          />
        </div>

        <ClickableLogoTiles
          title="About Client Logos Wall"
          logos={data.clients.items.map((item) => ({
            name: item.name,
            src: item.logoSrc || "",
          }))}
          savedLogos={saved?.clients.items.map((item) => ({
            name: item.name,
            src: item.logoSrc || "",
          }))}
          onPickLogo={(idx) =>
            onOpenImagePicker({ kind: "about-client-logo", clientIndex: idx })
          }
          onRemoveLogo={(idx) => {
            const items = data.clients.items.filter((_, i) => i !== idx);
            onChange({ ...data, clients: { ...data.clients, items } });
          }}
          onAddLogo={() =>
            onOpenImagePicker({ kind: "about-client-logo", clientIndex: null })
          }
          onResetLogos={
            saved?.clients.items
              ? () =>
                  onChange({
                    ...data,
                    clients: { ...data.clients, items: saved.clients.items },
                  })
              : undefined
          }
        />

        {/* Stats Row */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">
              Bottom Metrics Bar ({data.clients.stats.length})
            </label>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...data,
                  clients: {
                    ...data.clients,
                    stats: [
                      ...data.clients.stats,
                      { value: "100%", label: "New Metric" },
                    ],
                  },
                })
              }
              className="text-[11px] font-semibold text-[#008BF8] hover:underline cursor-pointer"
            >
              + Add Metric
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {data.clients.stats.map((st, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-1.5"
              >
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={st.value}
                    onChange={(e) => {
                      const stats = [...data.clients.stats];
                      stats[idx] = { ...st, value: e.target.value };
                      onChange({ ...data, clients: { ...data.clients, stats } });
                    }}
                    placeholder="Value"
                    className={`${inputClass(false)} font-bold`}
                  />
                  {data.clients.stats.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          clients: {
                            ...data.clients,
                            stats: data.clients.stats.filter((_, i) => i !== idx),
                          },
                        })
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={st.label}
                  onChange={(e) => {
                    const stats = [...data.clients.stats];
                    stats[idx] = { ...st, label: e.target.value };
                    onChange({ ...data, clients: { ...data.clients, stats } });
                  }}
                  placeholder="Label"
                  className={inputClass(false)}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Closing Philosophy & CTA */}
      <section
        id="cms-section-about-philosophy"
        className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
          JSON.stringify(data.philosophy) !== JSON.stringify(saved?.philosophy)
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-[#0F1923]">
              5. Closing Philosophy &amp; Page CTA
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[#008BF8]/10 text-[#008BF8]">
              <ImageIcon className="w-3 h-3" />
              Author Avatar
            </span>
          </div>
          <InlineSectionSaveButton
            dirty={JSON.stringify(data.philosophy) !== JSON.stringify(saved?.philosophy)}
            saving={savingSectionKey === "about-philosophy"}
            onSave={onSaveSlice ? () => onSaveSlice("philosophy") : undefined}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-start">
          <button
            type="button"
            onClick={() => onOpenImagePicker({ kind: "about-philosophy-avatar" })}
            className="p-2.5 rounded-xl border-2 border-dashed border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] flex items-center gap-3 cursor-pointer shrink-0"
          >
            <div className="w-12 h-12 rounded-full border border-slate-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.philosophy.authorAvatar}
                alt={data.philosophy.authorName}
                className="w-full h-full object-cover"
              />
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

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            <input
              type="text"
              value={data.philosophy.headline}
              onChange={(e) =>
                onChange({
                  ...data,
                  philosophy: { ...data.philosophy, headline: e.target.value },
                })
              }
              placeholder="Closing Headline"
              className={`${inputClass(
                data.philosophy.headline !== (saved?.philosophy.headline ?? "")
              )} font-bold sm:col-span-2`}
            />
            <textarea
              rows={2}
              value={data.philosophy.quote}
              onChange={(e) =>
                onChange({
                  ...data,
                  philosophy: { ...data.philosophy, quote: e.target.value },
                })
              }
              placeholder="Founder closing quote..."
              className={`${inputClass(
                data.philosophy.quote !== (saved?.philosophy.quote ?? "")
              )} sm:col-span-2`}
            />
            <input
              type="text"
              value={data.philosophy.authorName}
              onChange={(e) =>
                onChange({
                  ...data,
                  philosophy: { ...data.philosophy, authorName: e.target.value },
                })
              }
              placeholder="Author Name"
              className={inputClass(
                data.philosophy.authorName !== (saved?.philosophy.authorName ?? "")
              )}
            />
            <input
              type="text"
              value={data.philosophy.authorRole}
              onChange={(e) =>
                onChange({
                  ...data,
                  philosophy: { ...data.philosophy, authorRole: e.target.value },
                })
              }
              placeholder="Author Role"
              className={inputClass(
                data.philosophy.authorRole !== (saved?.philosophy.authorRole ?? "")
              )}
            />
            <input
              type="text"
              value={data.philosophy.primaryCtaText}
              onChange={(e) =>
                onChange({
                  ...data,
                  philosophy: {
                    ...data.philosophy,
                    primaryCtaText: e.target.value,
                  },
                })
              }
              placeholder="Primary CTA Label"
              className={inputClass(
                data.philosophy.primaryCtaText !==
                  (saved?.philosophy.primaryCtaText ?? "")
              )}
            />
            <input
              type="text"
              value={data.philosophy.primaryCtaLink}
              onChange={(e) =>
                onChange({
                  ...data,
                  philosophy: {
                    ...data.philosophy,
                    primaryCtaLink: e.target.value,
                  },
                })
              }
              placeholder="Primary CTA Link"
              className={`${inputClass(
                data.philosophy.primaryCtaLink !==
                  (saved?.philosophy.primaryCtaLink ?? "")
              )} font-mono`}
            />
            <input
              type="text"
              value={data.philosophy.secondaryCtaText}
              onChange={(e) =>
                onChange({
                  ...data,
                  philosophy: {
                    ...data.philosophy,
                    secondaryCtaText: e.target.value,
                  },
                })
              }
              placeholder="Secondary CTA Label"
              className={inputClass(
                data.philosophy.secondaryCtaText !==
                  (saved?.philosophy.secondaryCtaText ?? "")
              )}
            />
            <input
              type="text"
              value={data.philosophy.secondaryCtaLink}
              onChange={(e) =>
                onChange({
                  ...data,
                  philosophy: {
                    ...data.philosophy,
                    secondaryCtaLink: e.target.value,
                  },
                })
              }
              placeholder="Secondary CTA Link"
              className={`${inputClass(
                data.philosophy.secondaryCtaLink !==
                  (saved?.philosophy.secondaryCtaLink ?? "")
              )} font-mono`}
            />
            <input
              type="text"
              value={data.philosophy.email}
              onChange={(e) =>
                onChange({
                  ...data,
                  philosophy: { ...data.philosophy, email: e.target.value },
                })
              }
              placeholder="Contact Email"
              className={inputClass(
                data.philosophy.email !== (saved?.philosophy.email ?? "")
              )}
            />
            <input
              type="text"
              value={data.philosophy.phone}
              onChange={(e) =>
                onChange({
                  ...data,
                  philosophy: { ...data.philosophy, phone: e.target.value },
                })
              }
              placeholder="Contact Phone"
              className={inputClass(
                data.philosophy.phone !== (saved?.philosophy.phone ?? "")
              )}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

/* ── 2. STOREFRONT LIVE EDITOR (FULL 1-TO-1 WITH /solutions/storefront) ── */
export function StorefrontPageLiveEditor({
  storefront,
  savedStorefront,
  onChangeStorefront,
  onSaveSlice,
  savingSectionKey,
  onOpenLogoPicker,
}: {
  storefront: NonNullable<SolutionsGlobalData["storefront"]>;
  savedStorefront?: SolutionsGlobalData["storefront"];
  onChangeStorefront: (next: NonNullable<SolutionsGlobalData["storefront"]>) => void;
  onSaveSlice?: (
    slice:
      | "storefront-marquee"
      | "storefront-journey"
      | "storefront-stories"
      | "storefront-cta"
  ) => void;
  savingSectionKey?: string | null;
  onOpenLogoPicker: (
    target:
      | { kind: "storefront-row1-logo"; index: number | null }
      | { kind: "storefront-row2-logo"; index: number | null }
      | { kind: "storefront-story-logo"; storyIndex: number; companyName: string }
      | { kind: "storefront-phase-visual"; phaseIndex: number; phaseTitle: string }
  ) => void;
}) {
  const [selectedStoryIdx, setSelectedStoryIdx] = useState(0);
  const [selectedPhaseIdx, setSelectedPhaseIdx] = useState(0);

  const phases =
    storefront.journeyPhases && storefront.journeyPhases.length > 0
      ? storefront.journeyPhases
      : DEFAULT_STOREFRONT_JOURNEY_PHASES;
  const savedPhases =
    savedStorefront?.journeyPhases && savedStorefront.journeyPhases.length > 0
      ? savedStorefront.journeyPhases
      : DEFAULT_STOREFRONT_JOURNEY_PHASES;
  const safePhaseIdx = Math.min(selectedPhaseIdx, Math.max(0, phases.length - 1));
  const activePhase = phases[safePhaseIdx];

  const stories = storefront.stories || [];
  const safeIdx = Math.min(selectedStoryIdx, Math.max(0, stories.length - 1));
  const activeStory = stories[safeIdx];
  const savedStory = savedStorefront?.stories?.[safeIdx];

  const closingValue: ClosingCtaBlock = {
    ...DEFAULT_STOREFRONT_CTA,
    ...storefront.closingCta,
  };

  const isMarqueeDirty =
    (storefront.ecosystemHeading || "Our Partner Ecosystem") !==
      (savedStorefront?.ecosystemHeading || "Our Partner Ecosystem") ||
    (storefront.ecosystemSubtitle || "") !==
      (savedStorefront?.ecosystemSubtitle || "") ||
    JSON.stringify(storefront.row1Logos) !==
      JSON.stringify(savedStorefront?.row1Logos) ||
    JSON.stringify(storefront.row2Logos) !==
      JSON.stringify(savedStorefront?.row2Logos);

  const isJourneyDirty =
    (storefront.journeyHeadline || DEFAULT_STOREFRONT_JOURNEY_HEADLINE) !==
      (savedStorefront?.journeyHeadline || DEFAULT_STOREFRONT_JOURNEY_HEADLINE) ||
    (storefront.journeySubtitle || DEFAULT_STOREFRONT_JOURNEY_SUBTITLE) !==
      (savedStorefront?.journeySubtitle || DEFAULT_STOREFRONT_JOURNEY_SUBTITLE) ||
    JSON.stringify(phases) !== JSON.stringify(savedPhases);

  const isStoriesDirty =
    (storefront.testimonialsHeading || "What Our Partners & Leaders Say") !==
      (savedStorefront?.testimonialsHeading || "What Our Partners & Leaders Say") ||
    (storefront.testimonialsSubheading || "") !==
      (savedStorefront?.testimonialsSubheading || "") ||
    JSON.stringify(storefront.stories) !==
      JSON.stringify(savedStorefront?.stories);

  const isCtaDirty =
    JSON.stringify(storefront.closingCta) !==
    JSON.stringify(savedStorefront?.closingCta);

  return (
    <div className="space-y-4">
      {/* 1. Ecosystem Marquee */}
      <section
        id="cms-section-storefront-marquee"
        className={`p-5 rounded-xl bg-white border space-y-5 scroll-mt-20 ${
          isMarqueeDirty
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-[#0F1923]">
              1. Partner Ecosystem Dual-Row Marquee
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[#008BF8]/10 text-[#008BF8]">
              <ImageIcon className="w-3 h-3" />
              {storefront.row1Logos.length + storefront.row2Logos.length} Live Logos
            </span>
          </div>
          <InlineSectionSaveButton
            dirty={isMarqueeDirty}
            saving={savingSectionKey === "storefront-marquee"}
            onSave={onSaveSlice ? () => onSaveSlice("storefront-marquee") : undefined}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={storefront.ecosystemHeading ?? "Our Partner Ecosystem"}
            onChange={(e) =>
              onChangeStorefront({ ...storefront, ecosystemHeading: e.target.value })
            }
            placeholder="Ecosystem Section Headline"
            className={`${inputClass(false)} font-bold`}
          />
          <input
            type="text"
            value={
              storefront.ecosystemSubtitle ??
              "Trusted by 100+ leading SaaS ISVs scaling their co-sell and transaction volume through AWS Marketplace Storefront."
            }
            onChange={(e) =>
              onChangeStorefront({ ...storefront, ecosystemSubtitle: e.target.value })
            }
            placeholder="Ecosystem Section Subtitle"
            className={inputClass(false)}
          />
        </div>

        <ClickableLogoTiles
          title="Ecosystem Marquee · Row 1 (Scrolls Left)"
          logos={storefront.row1Logos}
          savedLogos={savedStorefront?.row1Logos}
          onPickLogo={(idx) =>
            onOpenLogoPicker({ kind: "storefront-row1-logo", index: idx })
          }
          onRemoveLogo={(idx) =>
            onChangeStorefront({
              ...storefront,
              row1Logos: storefront.row1Logos.filter((_, i) => i !== idx),
            })
          }
          onAddLogo={() =>
            onOpenLogoPicker({ kind: "storefront-row1-logo", index: null })
          }
          onResetLogos={
            savedStorefront?.row1Logos
              ? () =>
                  onChangeStorefront({
                    ...storefront,
                    row1Logos: savedStorefront.row1Logos,
                  })
              : undefined
          }
        />

        <ClickableLogoTiles
          title="Ecosystem Marquee · Row 2 (Scrolls Right)"
          logos={storefront.row2Logos}
          savedLogos={savedStorefront?.row2Logos}
          onPickLogo={(idx) =>
            onOpenLogoPicker({ kind: "storefront-row2-logo", index: idx })
          }
          onRemoveLogo={(idx) =>
            onChangeStorefront({
              ...storefront,
              row2Logos: storefront.row2Logos.filter((_, i) => i !== idx),
            })
          }
          onAddLogo={() =>
            onOpenLogoPicker({ kind: "storefront-row2-logo", index: null })
          }
          onResetLogos={
            savedStorefront?.row2Logos
              ? () =>
                  onChangeStorefront({
                    ...storefront,
                    row2Logos: savedStorefront.row2Logos,
                  })
              : undefined
          }
        />
      </section>

      {/* 2. What We Helped Build: Storefront Journey Phases */}
      <section
        id="cms-section-storefront-journey"
        className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
          isJourneyDirty
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <h3 className="text-sm font-bold text-[#0F1923]">
            2. What We Helped Build: Storefront Journey ({phases.length} Phases)
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = [
                  ...phases,
                  {
                    badge: "NEW PHASE",
                    title: "New Storefront Milestone",
                    description: "Describe this architectural or execution phase...",
                    deliverablesLabel: "Core Deliverables",
                    deliverables: ["Key Storefront Deliverable"],
                    visualSrc: "/images/solutions/sf-1.jpg",
                    visualAlt: "Storefront Milestone Visual",
                  },
                ];
                onChangeStorefront({ ...storefront, journeyPhases: next });
                setSelectedPhaseIdx(next.length - 1);
              }}
              className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-[#008BF8]/10 text-[#008BF8] text-[11px] font-semibold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Phase</span>
            </button>
            <InlineSectionSaveButton
              dirty={isJourneyDirty}
              saving={savingSectionKey === "storefront-journey"}
              onSave={onSaveSlice ? () => onSaveSlice("storefront-journey") : undefined}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={storefront.journeyHeadline ?? DEFAULT_STOREFRONT_JOURNEY_HEADLINE}
            onChange={(e) =>
              onChangeStorefront({ ...storefront, journeyHeadline: e.target.value })
            }
            placeholder="Journey Section Headline"
            className={`${inputClass(false)} font-bold`}
          />
          <input
            type="text"
            value={storefront.journeySubtitle ?? DEFAULT_STOREFRONT_JOURNEY_SUBTITLE}
            onChange={(e) =>
              onChangeStorefront({ ...storefront, journeySubtitle: e.target.value })
            }
            placeholder="Journey Section Subtitle"
            className={inputClass(false)}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {phases.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedPhaseIdx(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                idx === safePhaseIdx
                  ? "bg-[#0F1923] text-white border-[#0F1923]"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-[#F5F7FB]"
              }`}
            >
              {String(idx + 1).padStart(2, "0")} · {p.title}
            </button>
          ))}
        </div>

        {activePhase && (
          <div className="p-4 rounded-xl border border-slate-200/80 bg-[#F5F7FB]/50 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  onOpenLogoPicker({
                    kind: "storefront-phase-visual",
                    phaseIndex: safePhaseIdx,
                    phaseTitle: activePhase.title,
                  })
                }
                className="p-2.5 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-[#008BF8] flex items-center gap-3 cursor-pointer"
              >
                <div className="w-16 h-12 rounded-md border border-slate-200 bg-[#F5F7FB] flex items-center justify-center p-1 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activePhase.visualSrc}
                    alt={activePhase.visualAlt}
                    className="max-h-10 max-w-full object-contain"
                  />
                </div>
                <div className="text-left">
                  <span className="text-[11px] font-bold text-[#0F1923] block">
                    Phase Studio-3D Graphic
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#008BF8]">
                    Pick from Media Vault
                  </span>
                </div>
              </button>

              {phases.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = phases.filter((_, i) => i !== safePhaseIdx);
                    onChangeStorefront({ ...storefront, journeyPhases: next });
                    setSelectedPhaseIdx(Math.max(0, safePhaseIdx - 1));
                  }}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Phase</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={activePhase.badge}
                onChange={(e) => {
                  const next = phases.map((p, i) =>
                    i === safePhaseIdx ? { ...p, badge: e.target.value } : p
                  );
                  onChangeStorefront({ ...storefront, journeyPhases: next });
                }}
                placeholder="Phase Eyebrow Badge"
                className={inputClass(false)}
              />
              <input
                type="text"
                value={activePhase.title}
                onChange={(e) => {
                  const next = phases.map((p, i) =>
                    i === safePhaseIdx ? { ...p, title: e.target.value } : p
                  );
                  onChangeStorefront({ ...storefront, journeyPhases: next });
                }}
                placeholder="Phase Title"
                className={`${inputClass(false)} font-bold`}
              />
              <textarea
                rows={2}
                value={activePhase.description}
                onChange={(e) => {
                  const next = phases.map((p, i) =>
                    i === safePhaseIdx ? { ...p, description: e.target.value } : p
                  );
                  onChangeStorefront({ ...storefront, journeyPhases: next });
                }}
                placeholder="Phase Narrative"
                className={`${inputClass(false)} sm:col-span-2`}
              />
            </div>

            <BulletListEditor
              label="Phase Deliverables"
              bullets={activePhase.deliverables}
              onChange={(nextBullets) => {
                const next = phases.map((p, i) =>
                  i === safePhaseIdx ? { ...p, deliverables: nextBullets } : p
                );
                onChangeStorefront({ ...storefront, journeyPhases: next });
              }}
            />
          </div>
        )}
      </section>

      {/* 3. Storefront Executive Testimonials (Full Add/Edit/Delete Brands & Quotes) */}
      <section
        id="cms-section-storefront-stories"
        className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
          isStoriesDirty
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-[#0F1923]">
              3. Storefront Executive Testimonials ({stories.length})
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[#008BF8]/10 text-[#008BF8]">
              <ImageIcon className="w-3 h-3" />
              Paired Brand Logos
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = [
                  ...stories,
                  {
                    id: `sf-brand-${Date.now().toString(36)}`,
                    company: "New Partner Brand",
                    shortName: "Partner",
                    logoSrc: "/aws-logo.png",
                    testimonials: [
                      {
                        name: "Executive Name",
                        role: "VP Alliances",
                        initials: "EN",
                        quote: "Storefront testimonial quote...",
                      },
                    ],
                  },
                ];
                onChangeStorefront({ ...storefront, stories: next });
                setSelectedStoryIdx(next.length - 1);
              }}
              className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-[#008BF8]/10 text-[#008BF8] text-[11px] font-semibold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Brand</span>
            </button>
            <InlineSectionSaveButton
              dirty={isStoriesDirty}
              saving={savingSectionKey === "storefront-stories"}
              onSave={onSaveSlice ? () => onSaveSlice("storefront-stories") : undefined}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={
              storefront.testimonialsHeading ?? "What Our Partners & Leaders Say"
            }
            onChange={(e) =>
              onChangeStorefront({
                ...storefront,
                testimonialsHeading: e.target.value,
              })
            }
            placeholder="Testimonials Section Headline"
            className={`${inputClass(false)} font-bold`}
          />
          <input
            type="text"
            value={
              storefront.testimonialsSubheading ??
              "Verified validation from AWS Marketplace leadership and Storefront launch partners."
            }
            onChange={(e) =>
              onChangeStorefront({
                ...storefront,
                testimonialsSubheading: e.target.value,
              })
            }
            placeholder="Testimonials Section Subheadline"
            className={inputClass(false)}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {stories.map((story, idx) => (
            <button
              key={story.id || idx}
              type="button"
              onClick={() => setSelectedStoryIdx(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer flex items-center gap-2 ${
                idx === safeIdx
                  ? "bg-[#0F1923] text-white border-[#0F1923]"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-[#F5F7FB]"
              }`}
            >
              {story.logoSrc && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={story.logoSrc}
                  alt={story.shortName || story.company}
                  className="h-3.5 w-auto object-contain bg-white rounded px-0.5"
                />
              )}
              <span>{story.shortName || story.company}</span>
            </button>
          ))}
        </div>

        {activeStory && (
          <div className="p-4 rounded-xl border border-slate-200/80 bg-[#F5F7FB]/50 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <button
                type="button"
                onClick={() =>
                  onOpenLogoPicker({
                    kind: "storefront-story-logo",
                    storyIndex: safeIdx,
                    companyName: activeStory.shortName || activeStory.company,
                  })
                }
                className="p-2.5 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-[#008BF8] flex items-center gap-3 cursor-pointer shrink-0"
              >
                <div className="w-16 h-12 rounded-md border border-slate-200 bg-[#F5F7FB] flex items-center justify-center p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeStory.logoSrc}
                    alt={activeStory.company}
                    className="max-h-9 max-w-full object-contain"
                  />
                </div>
                <div className="text-left">
                  <span className="text-[11px] font-bold text-[#0F1923] block">
                    Brand Logo
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#008BF8]">
                    Change Logo
                  </span>
                </div>
              </button>

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={activeStory.company}
                  onChange={(e) => {
                    const next = stories.map((s, i) =>
                      i === safeIdx ? { ...s, company: e.target.value } : s
                    );
                    onChangeStorefront({ ...storefront, stories: next });
                  }}
                  placeholder="Company Name"
                  className={inputClass(
                    activeStory.company !== (savedStory?.company ?? "")
                  )}
                />
                <input
                  type="text"
                  value={activeStory.shortName}
                  onChange={(e) => {
                    const next = stories.map((s, i) =>
                      i === safeIdx ? { ...s, shortName: e.target.value } : s
                    );
                    onChangeStorefront({ ...storefront, stories: next });
                  }}
                  placeholder="Tab Short Label"
                  className={inputClass(
                    activeStory.shortName !== (savedStory?.shortName ?? "")
                  )}
                />
              </div>

              {stories.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = stories.filter((_, i) => i !== safeIdx);
                    onChangeStorefront({ ...storefront, stories: next });
                    setSelectedStoryIdx(Math.max(0, safeIdx - 1));
                  }}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                  title="Delete brand testimonial"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {activeStory.testimonials.map((t, tIdx) => (
              <div
                key={tIdx}
                className="p-3 rounded-lg bg-white border border-slate-200/80 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={t.name}
                      onChange={(e) => {
                        const next = stories.map((s, sI) =>
                          sI === safeIdx
                            ? {
                                ...s,
                                testimonials: s.testimonials.map((tm, tmI) =>
                                  tmI === tIdx ? { ...tm, name: e.target.value } : tm
                                ),
                              }
                            : s
                        );
                        onChangeStorefront({ ...storefront, stories: next });
                      }}
                      placeholder="Speaker Name"
                      className={inputClass(
                        t.name !== (savedStory?.testimonials?.[tIdx]?.name ?? "")
                      )}
                    />
                    <input
                      type="text"
                      value={t.role}
                      onChange={(e) => {
                        const next = stories.map((s, sI) =>
                          sI === safeIdx
                            ? {
                                ...s,
                                testimonials: s.testimonials.map((tm, tmI) =>
                                  tmI === tIdx ? { ...tm, role: e.target.value } : tm
                                ),
                              }
                            : s
                        );
                        onChangeStorefront({ ...storefront, stories: next });
                      }}
                      placeholder="Speaker Role"
                      className={inputClass(
                        t.role !== (savedStory?.testimonials?.[tIdx]?.role ?? "")
                      )}
                    />
                    <input
                      type="text"
                      value={t.initials}
                      onChange={(e) => {
                        const next = stories.map((s, sI) =>
                          sI === safeIdx
                            ? {
                                ...s,
                                testimonials: s.testimonials.map((tm, tmI) =>
                                  tmI === tIdx
                                    ? { ...tm, initials: e.target.value }
                                    : tm
                                ),
                              }
                            : s
                        );
                        onChangeStorefront({ ...storefront, stories: next });
                      }}
                      placeholder="Initials"
                      className={`${inputClass(false)} font-mono`}
                    />
                  </div>
                  {activeStory.testimonials.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = stories.map((s, sI) =>
                          sI === safeIdx
                            ? {
                                ...s,
                                testimonials: s.testimonials.filter(
                                  (_, idx) => idx !== tIdx
                                ),
                              }
                            : s
                        );
                        onChangeStorefront({ ...storefront, stories: next });
                      }}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={t.quote}
                  onChange={(e) => {
                    const next = stories.map((s, sI) =>
                      sI === safeIdx
                        ? {
                            ...s,
                            testimonials: s.testimonials.map((tm, tmI) =>
                              tmI === tIdx ? { ...tm, quote: e.target.value } : tm
                            ),
                          }
                        : s
                    );
                    onChangeStorefront({ ...storefront, stories: next });
                  }}
                  placeholder="Quote"
                  className={inputClass(
                    t.quote !== (savedStory?.testimonials?.[tIdx]?.quote ?? "")
                  )}
                />
              </div>
            ))}

            <button
              type="button"
              onClick={() => {
                const next = stories.map((s, sI) =>
                  sI === safeIdx
                    ? {
                        ...s,
                        testimonials: [
                          ...s.testimonials,
                          {
                            name: "New Executive",
                            role: "Partner Leader",
                            initials: "NE",
                            quote: "Enter executive quote...",
                          },
                        ],
                      }
                    : s
                );
                onChangeStorefront({ ...storefront, stories: next });
              }}
              className="text-[11px] font-semibold text-[#008BF8] hover:underline cursor-pointer"
            >
              + Add Quote for {activeStory.shortName || activeStory.company}
            </button>
          </div>
        )}
      </section>

      {/* 4. Storefront Closing CTA */}
      <section
        id="cms-section-storefront-cta"
        className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
          isCtaDirty
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <h3 className="text-sm font-bold text-[#0F1923]">
            4. Storefront Closing Call To Action
          </h3>
          <InlineSectionSaveButton
            dirty={isCtaDirty}
            saving={savingSectionKey === "storefront-cta"}
            onSave={onSaveSlice ? () => onSaveSlice("storefront-cta") : undefined}
          />
        </div>
        <ClosingCtaEditorFields
          value={closingValue}
          saved={savedStorefront?.closingCta}
          onChange={(nextCta) =>
            onChangeStorefront({ ...storefront, closingCta: nextCta })
          }
        />
      </section>
    </div>
  );
}

/* ── 3. PARTNERS & ALLIANCES LIVE EDITOR (DOSSIERS + PAGE COPY & CTAs) ── */
export function PartnersPageLiveEditor({
  registry,
  savedRegistry,
  onChangeRegistry,
  onSave,
  saving = false,
  onOpenDossierLogoPicker,
}: {
  registry: PartnersRegistryData;
  savedRegistry: PartnersRegistryData | null;
  onChangeRegistry: (next: PartnersRegistryData) => void;
  onSave?: () => void;
  saving?: boolean;
  onOpenDossierLogoPicker: (dossierId: string, partnerName: string) => void;
}) {
  const dossiers = registry.dossiers || [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const safeIdx = Math.min(selectedIdx, Math.max(0, dossiers.length - 1));
  const active = dossiers[safeIdx];
  const savedActive = savedRegistry?.dossiers?.[safeIdx];

  const copy = {
    ...DEFAULT_PARTNERS_PAGE_COPY,
    ...registry.pageCopy,
    cloudCta: {
      ...DEFAULT_PARTNERS_PAGE_COPY.cloudCta,
      ...registry.pageCopy?.cloudCta,
    },
    allianceCta: {
      ...DEFAULT_PARTNERS_PAGE_COPY.allianceCta,
      ...registry.pageCopy?.allianceCta,
    },
    cloudWhyBenefits:
      registry.pageCopy?.cloudWhyBenefits &&
      registry.pageCopy.cloudWhyBenefits.length > 0
        ? registry.pageCopy.cloudWhyBenefits
        : DEFAULT_PARTNERS_PAGE_COPY.cloudWhyBenefits,
  };

  const isDirty = JSON.stringify(registry) !== JSON.stringify(savedRegistry);

  const patchCopy = (
    patch: Partial<typeof DEFAULT_PARTNERS_PAGE_COPY>
  ) => {
    onChangeRegistry({
      ...registry,
      pageCopy: { ...copy, ...patch },
    });
  };

  const patchActiveDossier = (patch: Partial<PartnerDossier>) => {
    const next = dossiers.map((d, i) =>
      i === safeIdx ? { ...d, ...patch } : d
    );
    onChangeRegistry({ ...registry, dossiers: next });
  };

  return (
    <div className="space-y-4">
      <section
        id="cms-section-partners-registry"
        className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
          isDirty
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-[#0F1923]">
              1. Cloud Partner Tracks &amp; Strategic Alliance Dossiers ({dossiers.length})
            </h3>
            <p className="text-xs text-slate-500">
              Click any Hyperscaler or Strategic Alliance to replace its logo, highlights, deliverables, quote, and drawer CTA.
            </p>
          </div>
          <InlineSectionSaveButton dirty={isDirty} saving={saving} onSave={onSave} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {dossiers.map((dossier, idx) => {
            const isSelected = idx === safeIdx;
            const isItemDirty =
              JSON.stringify(dossier) !==
              JSON.stringify(savedRegistry?.dossiers?.[idx]);
            return (
              <button
                key={dossier.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1.5 cursor-pointer transition ${
                  isItemDirty
                    ? "border-amber-400 bg-amber-50/45"
                    : isSelected
                    ? "border-[#008BF8] bg-[#008BF8]/6 ring-2 ring-[#008BF8]/20"
                    : "border-slate-200 bg-[#F5F7FB]/60 hover:border-slate-300"
                }`}
              >
                <div className="h-9 w-full flex items-center justify-center bg-white rounded-md p-1 border border-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dossier.logo}
                    alt={dossier.name}
                    className="max-h-7 max-w-full object-contain"
                  />
                </div>
                <span className="text-[11px] font-bold text-[#0F1923] truncate w-full">
                  {dossier.name}
                </span>
              </button>
            );
          })}
        </div>

        {active && (
          <div className="p-4 rounded-xl border border-slate-200/80 bg-[#F5F7FB]/50 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <button
                type="button"
                onClick={() => onOpenDossierLogoPicker(active.id, active.name)}
                className="p-3 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-[#008BF8] flex items-center gap-3 cursor-pointer shrink-0"
              >
                <div className="w-16 h-12 rounded-md border border-slate-200 bg-[#F5F7FB] flex items-center justify-center p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={active.logo}
                    alt={active.name}
                    className="max-h-9 max-w-full object-contain"
                  />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-[#0F1923] block">
                    {active.name} Logo
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#008BF8]">
                    Replace from Vault
                  </span>
                </div>
              </button>

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={active.name}
                  onChange={(e) => patchActiveDossier({ name: e.target.value })}
                  placeholder="Partner Name"
                  className={inputClass(active.name !== (savedActive?.name ?? ""))}
                />
                <input
                  type="text"
                  value={active.badge}
                  onChange={(e) => patchActiveDossier({ badge: e.target.value })}
                  placeholder="Category Badge"
                  className={inputClass(active.badge !== (savedActive?.badge ?? ""))}
                />
                <input
                  type="text"
                  value={active.tagline}
                  onChange={(e) => patchActiveDossier({ tagline: e.target.value })}
                  placeholder="Tagline"
                  className={inputClass(active.tagline !== (savedActive?.tagline ?? ""))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={active.drawerTitle}
                onChange={(e) => patchActiveDossier({ drawerTitle: e.target.value })}
                placeholder="Dossier Title"
                className={`${inputClass(
                  active.drawerTitle !== (savedActive?.drawerTitle ?? "")
                )} font-bold`}
              />
              <input
                type="text"
                value={active.primaryCtaLabel || ""}
                onChange={(e) => patchActiveDossier({ primaryCtaLabel: e.target.value })}
                placeholder="Primary CTA Label"
                className={inputClass(
                  (active.primaryCtaLabel || "") !==
                    (savedActive?.primaryCtaLabel || "")
                )}
              />
              <textarea
                rows={2}
                value={active.drawerSubtitle || active.summary}
                onChange={(e) =>
                  patchActiveDossier({
                    drawerSubtitle: e.target.value,
                    summary: e.target.value,
                  })
                }
                placeholder="Summary / Card Description"
                className={`${inputClass(
                  (active.drawerSubtitle || active.summary) !==
                    (savedActive?.drawerSubtitle || savedActive?.summary || "")
                )} md:col-span-2`}
              />
            </div>

            <BulletListEditor
              label="Key Highlights"
              bullets={active.highlights || []}
              addLabel="Add Highlight"
              onChange={(nextHighlights) =>
                patchActiveDossier({ highlights: nextHighlights })
              }
            />
          </div>
        )}
      </section>

      {/* 2. Partners Page Section Copy & CTAs */}
      <section
        id="cms-section-partners-copy"
        className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
          isDirty
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <h3 className="text-sm font-bold text-[#0F1923]">
            2. Cloud Marketplaces &amp; Strategic Alliances Headings &amp; CTAs
          </h3>
          <InlineSectionSaveButton dirty={isDirty} saving={saving} onSave={onSave} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Cloud Tracks Headline
            </label>
            <input
              type="text"
              value={copy.cloudTracksHeadline}
              onChange={(e) => patchCopy({ cloudTracksHeadline: e.target.value })}
              className={`${inputClass(false)} font-bold`}
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Cloud Tracks Subtitle
            </label>
            <input
              type="text"
              value={copy.cloudTracksSubtitle}
              onChange={(e) => patchCopy({ cloudTracksSubtitle: e.target.value })}
              className={inputClass(false)}
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Cloud Unlock Box Heading
            </label>
            <input
              type="text"
              value={copy.cloudUnlockHeading}
              onChange={(e) => patchCopy({ cloudUnlockHeading: e.target.value })}
              className={inputClass(false)}
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Why Cloud Leaders Heading
            </label>
            <input
              type="text"
              value={copy.cloudWhyHeading}
              onChange={(e) => patchCopy({ cloudWhyHeading: e.target.value })}
              className={inputClass(false)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {copy.cloudWhyBenefits.map((b, bIdx) => (
            <div
              key={bIdx}
              className="p-3 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-1.5"
            >
              <input
                type="text"
                value={b.title}
                onChange={(e) => {
                  const next = [...copy.cloudWhyBenefits];
                  next[bIdx] = { ...b, title: e.target.value };
                  patchCopy({ cloudWhyBenefits: next });
                }}
                className={`${inputClass(false)} font-bold`}
              />
              <textarea
                rows={2}
                value={b.desc}
                onChange={(e) => {
                  const next = [...copy.cloudWhyBenefits];
                  next[bIdx] = { ...b, desc: e.target.value };
                  patchCopy({ cloudWhyBenefits: next });
                }}
                className={inputClass(false)}
              />
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <h4 className="text-xs font-bold text-[#0F1923]">Cloud Marketplaces Closing CTA</h4>
          <ClosingCtaEditorFields
            value={copy.cloudCta}
            onChange={(nextCta) => patchCopy({ cloudCta: nextCta })}
          />
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <h4 className="text-xs font-bold text-[#0F1923]">
            Strategic Alliances View (?view=strategic-alliances)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={copy.allianceHeroEyebrow}
              onChange={(e) => patchCopy({ allianceHeroEyebrow: e.target.value })}
              placeholder="Alliances Eyebrow"
              className={inputClass(false)}
            />
            <input
              type="text"
              value={copy.allianceHeroTitle}
              onChange={(e) => patchCopy({ allianceHeroTitle: e.target.value })}
              placeholder="Alliances Hero Headline"
              className={`${inputClass(false)} font-bold`}
            />
            <textarea
              rows={2}
              value={copy.allianceHeroSubtitle}
              onChange={(e) => patchCopy({ allianceHeroSubtitle: e.target.value })}
              placeholder="Alliances Hero Subtitle"
              className={`${inputClass(false)} md:col-span-2`}
            />
            <input
              type="text"
              value={copy.allianceStageHeadline}
              onChange={(e) => patchCopy({ allianceStageHeadline: e.target.value })}
              placeholder="Alliances Stage Headline"
              className={`${inputClass(false)} font-bold`}
            />
            <input
              type="text"
              value={copy.allianceStageSubtitle}
              onChange={(e) => patchCopy({ allianceStageSubtitle: e.target.value })}
              placeholder="Alliances Stage Subtitle"
              className={inputClass(false)}
            />
          </div>

          <h4 className="text-xs font-bold text-[#0F1923] pt-2">
            Strategic Alliances Closing CTA
          </h4>
          <ClosingCtaEditorFields
            value={copy.allianceCta}
            onChange={(nextCta) => patchCopy({ allianceCta: nextCta })}
          />
        </div>
      </section>
    </div>
  );
}

/* ── 4. SOLUTIONS S-CURVE & CATALOG EDITOR (ALL FIELDS IN S-CURVE EDITABLE!) ── */
type CatalogTrack = ProgramItem | ServiceItem | SystemItem;

export function SolutionsCatalogLiveEditor<K extends string>({
  title,
  items,
  savedItems,
  keys,
  suiteHeadline,
  savedSuiteHeadline,
  suiteSubtitle,
  savedSuiteSubtitle,
  closingCta,
  savedClosingCta,
  onChangeSuiteHeader,
  onChangeClosingCta,
  onChange,
  onSave,
  saving = false,
}: {
  title: string;
  items: Record<K, CatalogTrack>;
  savedItems?: Record<K, CatalogTrack>;
  keys: K[];
  suiteHeadline: string;
  savedSuiteHeadline?: string;
  suiteSubtitle: string;
  savedSuiteSubtitle?: string;
  closingCta: ClosingCtaBlock;
  savedClosingCta?: Partial<ClosingCtaBlock>;
  onChangeSuiteHeader: (headline: string, subtitle: string) => void;
  onChangeClosingCta: (next: ClosingCtaBlock) => void;
  onChange: (next: Record<K, CatalogTrack>) => void;
  onSave?: () => void;
  saving?: boolean;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const safeIdx = Math.min(selectedIdx, Math.max(0, keys.length - 1));
  const activeKey = keys[safeIdx];
  const active = activeKey ? items[activeKey] : undefined;
  const saved = activeKey ? savedItems?.[activeKey] : undefined;
  const isDirty =
    JSON.stringify(items) !== JSON.stringify(savedItems) ||
    suiteHeadline !== (savedSuiteHeadline ?? suiteHeadline) ||
    suiteSubtitle !== (savedSuiteSubtitle ?? suiteSubtitle) ||
    JSON.stringify(closingCta) !==
      JSON.stringify({ ...closingCta, ...savedClosingCta });

  if (!active || !activeKey) return null;

  const patchActive = (patch: Partial<CatalogTrack>) => {
    onChange({
      ...items,
      [activeKey]: { ...active, ...patch } as CatalogTrack,
    });
  };

  return (
    <div className="space-y-4">
      <section
        id="cms-section-solutions-catalog"
        className={`p-5 rounded-xl bg-white border space-y-4 scroll-mt-20 ${
          isDirty
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/85"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-[#0F1923]">{title}</h3>
            <p className="text-xs text-slate-500">
              Edit the challenge switcher header, every S-curve stage (Stage Fit, Execution Bullets, Metrics, Outputs), briefing CTA, and page closing CTA.
            </p>
          </div>
          <InlineSectionSaveButton dirty={isDirty} saving={saving} onSave={onSave} />
        </div>

        {/* Section Header Above Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F5F7FB]/60 border border-slate-200/80">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Suite Overview Headline (Before Track Selected)
            </label>
            <input
              type="text"
              value={suiteHeadline}
              onChange={(e) => onChangeSuiteHeader(e.target.value, suiteSubtitle)}
              className={`${inputClass(
                savedSuiteHeadline !== undefined &&
                  suiteHeadline !== savedSuiteHeadline
              )} font-bold`}
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Suite Overview Subtitle
            </label>
            <input
              type="text"
              value={suiteSubtitle}
              onChange={(e) => onChangeSuiteHeader(suiteHeadline, e.target.value)}
              className={inputClass(
                savedSuiteSubtitle !== undefined &&
                  suiteSubtitle !== savedSuiteSubtitle
              )}
            />
          </div>
        </div>

        {/* Track Switcher Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {keys.map((k, idx) => {
            const item = items[k];
            if (!item) return null;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  idx === safeIdx
                    ? "bg-[#0F1923] text-white border-[#0F1923]"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-[#F5F7FB]"
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        {/* Active Track Details + Complete 3-Row S-Curve Editor */}
        <div className="p-4 rounded-xl border border-slate-200/80 bg-[#F5F7FB]/45 space-y-5">
          {/* A. Switcher Button & Header */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Switcher Card &amp; Header ({active.name})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Track / Program Name
                </label>
                <input
                  type="text"
                  value={active.name}
                  onChange={(e) => patchActive({ name: e.target.value })}
                  className={`${inputClass(active.name !== (saved?.name ?? ""))} font-bold`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Card Tag Pill
                </label>
                <input
                  type="text"
                  value={active.tag}
                  onChange={(e) => patchActive({ tag: e.target.value })}
                  className={inputClass(active.tag !== (saved?.tag ?? ""))}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Duration / Stage Badge
                </label>
                <input
                  type="text"
                  value={active.duration}
                  onChange={(e) => patchActive({ duration: e.target.value })}
                  className={inputClass(active.duration !== (saved?.duration ?? ""))}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Challenge Switcher Prompt (Button Text)
                </label>
                <input
                  type="text"
                  value={active.problemPrompt}
                  onChange={(e) => patchActive({ problemPrompt: e.target.value })}
                  className={inputClass(
                    active.problemPrompt !== (saved?.problemPrompt ?? "")
                  )}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Switcher Resolution Label
                </label>
                <input
                  type="text"
                  value={active.resolutionText}
                  onChange={(e) => patchActive({ resolutionText: e.target.value })}
                  className={inputClass(
                    active.resolutionText !== (saved?.resolutionText ?? "")
                  )}
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Solution Headline &amp; Description
                </label>
                <input
                  type="text"
                  value={active.solutionName}
                  onChange={(e) => patchActive({ solutionName: e.target.value })}
                  className={`${inputClass(
                    active.solutionName !== (saved?.solutionName ?? "")
                  )} font-bold mb-2`}
                />
                <textarea
                  rows={2}
                  value={active.solutionDescription}
                  onChange={(e) =>
                    patchActive({ solutionDescription: e.target.value })
                  }
                  className={inputClass(
                    active.solutionDescription !== (saved?.solutionDescription ?? "")
                  )}
                />
              </div>
            </div>
          </div>

          {/* B. S-Curve Row 1: Ideal Stage Fit */}
          <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-[#0F1923]">
                S-Curve Row 1 · Ideal Stage &amp; Fit
              </span>
              <input
                type="text"
                value={active.row1Eyebrow || "Ideal Stage & Fit"}
                onChange={(e) => patchActive({ row1Eyebrow: e.target.value })}
                placeholder="Row 1 Eyebrow Label"
                className="px-2.5 py-1 text-[11px] font-mono font-bold text-[#008BF8] rounded border border-slate-200 w-full sm:w-56"
              />
            </div>

            <BulletListEditor
              label="Row 1 Fit Criteria Bullets"
              bullets={active.idealStageFit?.bullets || []}
              onChange={(nextBullets) =>
                patchActive({
                  idealStageFit: { ...active.idealStageFit, bullets: nextBullets },
                })
              }
            />
          </div>

          {/* C. S-Curve Row 2: Execution Scope */}
          <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-[#0F1923]">
                S-Curve Row 2 · Execution Scope
              </span>
              <input
                type="text"
                value={active.row2Eyebrow || "Execution Focus"}
                onChange={(e) => patchActive({ row2Eyebrow: e.target.value })}
                placeholder="Row 2 Eyebrow Label"
                className="px-2.5 py-1 text-[11px] font-mono font-bold text-[#008BF8] rounded border border-slate-200 w-full sm:w-56"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Row 2 Execution Headline
              </label>
              <input
                type="text"
                value={active.executionScope?.headline || ""}
                onChange={(e) =>
                  patchActive({
                    executionScope: {
                      ...active.executionScope,
                      headline: e.target.value,
                    },
                  })
                }
                className={`${inputClass(false)} font-bold`}
              />
            </div>

            <BulletListEditor
              label="Row 2 Execution Bullets"
              bullets={active.executionScope?.bullets || []}
              onChange={(nextBullets) =>
                patchActive({
                  executionScope: {
                    ...active.executionScope,
                    bullets: nextBullets,
                  },
                })
              }
            />
          </div>

          {/* D. S-Curve Row 3: Outputs & Impact Metrics */}
          <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-[#0F1923]">
                S-Curve Row 3 · Outputs &amp; Impact Metrics
              </span>
              <button
                type="button"
                onClick={() =>
                  patchActive({
                    impactOutcomes: {
                      ...active.impactOutcomes,
                      metrics: [
                        ...(active.impactOutcomes?.metrics || []),
                        { metric: "100%", label: "New KPI Metric" },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#008BF8] hover:underline cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Metric Box</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(active.impactOutcomes?.metrics || []).map((m, mIdx) => (
                <div
                  key={mIdx}
                  className="p-2.5 rounded-lg bg-[#F5F7FB]/70 border border-slate-200/80 space-y-1.5"
                >
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={m.metric}
                      onChange={(e) => {
                        const metrics = [...active.impactOutcomes.metrics];
                        metrics[mIdx] = { ...m, metric: e.target.value };
                        patchActive({
                          impactOutcomes: { ...active.impactOutcomes, metrics },
                        });
                      }}
                      placeholder="Metric (e.g. 30 Days)"
                      className={`${inputClass(false)} font-bold`}
                    />
                    {active.impactOutcomes.metrics.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          patchActive({
                            impactOutcomes: {
                              ...active.impactOutcomes,
                              metrics: active.impactOutcomes.metrics.filter(
                                (_, i) => i !== mIdx
                              ),
                            },
                          })
                        }
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={m.label}
                    onChange={(e) => {
                      const metrics = [...active.impactOutcomes.metrics];
                      metrics[mIdx] = { ...m, label: e.target.value };
                      patchActive({
                        impactOutcomes: { ...active.impactOutcomes, metrics },
                      });
                    }}
                    placeholder="Metric Label"
                    className={inputClass(false)}
                  />
                </div>
              ))}
            </div>

            <BulletListEditor
              label="Outputs Shown Inside Row 3"
              bullets={active.outputsDeliverables?.bullets || []}
              addLabel="Add Output"
              onChange={(nextBullets) =>
                patchActive({
                  outputsDeliverables: {
                    ...active.outputsDeliverables,
                    bullets: nextBullets,
                  },
                })
              }
            />

            {/* Briefing CTA Button below S-Curve */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Bottom Briefing CTA Label
                </label>
                <input
                  type="text"
                  value={active.briefingCtaText || `Book ${active.name} Briefing`}
                  onChange={(e) => patchActive({ briefingCtaText: e.target.value })}
                  className={inputClass(false)}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Bottom Briefing CTA Link (Optional override)
                </label>
                <input
                  type="text"
                  value={active.briefingCtaLink || ""}
                  onChange={(e) => patchActive({ briefingCtaLink: e.target.value })}
                  placeholder="Default: Calendly URL"
                  className={`${inputClass(false)} font-mono`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Closing Page Call-to-Action */}
        <div className="p-4 rounded-xl border border-slate-200/80 bg-[#F5F7FB]/50 space-y-3">
          <h4 className="text-xs font-bold text-[#0F1923]">
            Page Closing Call To Action
          </h4>
          <ClosingCtaEditorFields
            value={closingCta}
            saved={savedClosingCta}
            onChange={onChangeClosingCta}
          />
        </div>
      </section>
    </div>
  );
}

/* ── 5. CONTACT & SUPPORT EXACT LIVE EDITORS ── */
export function ContactSupportLiveEditor({
  pageId,
  sections,
  savedSections,
  onUpdateSection,
  onSaveSection,
  savingSectionKey,
}: {
  pageId: "page-contact" | "page-support";
  sections: { section: PageSectionItem; originalIndex: number }[];
  savedSections: PageSectionItem[];
  onUpdateSection: (
    sectionIndex: number,
    field: keyof PageSectionItem,
    value: unknown
  ) => void;
  onSaveSection: (sectionId: string, originalIndex: number) => void;
  savingSectionKey?: string | null;
}) {
  const findEntry = (id: string) => sections.find((e) => e.section.id === id);

  if (pageId === "page-contact") {
    const cal = findEntry("diagnostic");
    const form = findEntry("inquiry-form");
    const calSaved = savedSections.find((s) => s.id === "diagnostic");
    const formSaved = savedSections.find((s) => s.id === "inquiry-form");
    const formMeta = (form?.section.meta || {}) as Record<string, string | undefined>;

    return (
      <div className="space-y-4">
        {cal && (
          <section className="p-5 rounded-xl bg-white border border-slate-200/85 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-[#0F1923]">
                1. Quick Calendar Strip Banner
              </h3>
              <InlineSectionSaveButton
                dirty={
                  JSON.stringify(cal.section) !== JSON.stringify(calSaved || {})
                }
                saving={savingSectionKey === `section-${cal.section.id}`}
                onSave={() => onSaveSection(cal.section.id, cal.originalIndex)}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={cal.section.headline || "Prefer to jump straight onto our calendar?"}
                onChange={(e) =>
                  onUpdateSection(cal.originalIndex, "headline", e.target.value)
                }
                placeholder="Banner Headline"
                className={`${inputClass(false)} font-bold`}
              />
              <input
                type="text"
                value={cal.section.subtitle || ""}
                onChange={(e) =>
                  onUpdateSection(cal.originalIndex, "subtitle", e.target.value)
                }
                placeholder="Banner Subtitle"
                className={inputClass(false)}
              />
              <input
                type="text"
                value={cal.section.ctaText || "Open Founder Calendar"}
                onChange={(e) =>
                  onUpdateSection(cal.originalIndex, "ctaText", e.target.value)
                }
                placeholder="Button Label"
                className={inputClass(false)}
              />
              <input
                type="text"
                value={cal.section.ctaLink || ""}
                onChange={(e) =>
                  onUpdateSection(cal.originalIndex, "ctaLink", e.target.value)
                }
                placeholder="Calendly URL"
                className={`${inputClass(false)} font-mono`}
              />
            </div>
          </section>
        )}

        {form && (
          <section className="p-5 rounded-xl bg-white border border-slate-200/85 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-[#0F1923]">
                2. Direct Contact Channels &amp; Inquiry Form Copy
              </h3>
              <InlineSectionSaveButton
                dirty={
                  JSON.stringify(form.section) !== JSON.stringify(formSaved || {})
                }
                saving={savingSectionKey === `section-${form.section.id}`}
                onSave={() => onSaveSection(form.section.id, form.originalIndex)}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={formMeta.directHeading || "Direct Contact Info"}
                onChange={(e) =>
                  onUpdateSection(form.originalIndex, "meta", {
                    ...formMeta,
                    directHeading: e.target.value,
                  })
                }
                placeholder="Left Column Heading"
                className={`${inputClass(false)} font-bold`}
              />
              <input
                type="text"
                value={formMeta.directSubtitle || ""}
                onChange={(e) =>
                  onUpdateSection(form.originalIndex, "meta", {
                    ...formMeta,
                    directSubtitle: e.target.value,
                  })
                }
                placeholder="Left Column Subtitle"
                className={inputClass(false)}
              />
              <input
                type="text"
                value={formMeta.founderEmail || "jen@saasnova.ai"}
                onChange={(e) =>
                  onUpdateSection(form.originalIndex, "meta", {
                    ...formMeta,
                    founderEmail: e.target.value,
                  })
                }
                placeholder="Founder Email"
                className={inputClass(false)}
              />
              <input
                type="text"
                value={formMeta.phone || "+1 (201) 755-5369"}
                onChange={(e) =>
                  onUpdateSection(form.originalIndex, "meta", {
                    ...formMeta,
                    phone: e.target.value,
                  })
                }
                placeholder="Direct Phone"
                className={inputClass(false)}
              />
              <input
                type="text"
                value={formMeta.marketingEmail || "marketing@saasnova.ai"}
                onChange={(e) =>
                  onUpdateSection(form.originalIndex, "meta", {
                    ...formMeta,
                    marketingEmail: e.target.value,
                  })
                }
                placeholder="Marketing Email"
                className={inputClass(false)}
              />
              <input
                type="text"
                value={formMeta.supportEmail || "support@saasnova.ai"}
                onChange={(e) =>
                  onUpdateSection(form.originalIndex, "meta", {
                    ...formMeta,
                    supportEmail: e.target.value,
                  })
                }
                placeholder="Support Email"
                className={inputClass(false)}
              />
              <input
                type="text"
                value={form.section.headline || "Send a Message Directly"}
                onChange={(e) =>
                  onUpdateSection(form.originalIndex, "headline", e.target.value)
                }
                placeholder="Form Heading"
                className={`${inputClass(false)} font-bold`}
              />
              <input
                type="text"
                value={form.section.subtitle || ""}
                onChange={(e) =>
                  onUpdateSection(form.originalIndex, "subtitle", e.target.value)
                }
                placeholder="Form Subtitle"
                className={inputClass(false)}
              />
            </div>
          </section>
        )}
      </div>
    );
  }

  // page-support
  const sla = findEntry("sla");
  const portal = findEntry("ticket-portal");
  const slaSaved = savedSections.find((s) => s.id === "sla");
  const portalSaved = savedSections.find((s) => s.id === "ticket-portal");
  const slaMeta = (sla?.section.meta || {}) as Record<string, string | undefined>;

  return (
    <div className="space-y-4">
      {sla && (
        <section className="p-5 rounded-xl bg-white border border-slate-200/85 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-[#0F1923]">
              1. Direct Support Channels Card
            </h3>
            <InlineSectionSaveButton
              dirty={
                JSON.stringify(sla.section) !== JSON.stringify(slaSaved || {})
              }
              saving={savingSectionKey === `section-${sla.section.id}`}
              onSave={() => onSaveSection(sla.section.id, sla.originalIndex)}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={sla.section.headline || "Direct Contact Info"}
              onChange={(e) =>
                onUpdateSection(sla.originalIndex, "headline", e.target.value)
              }
              placeholder="Direct Info Headline"
              className={`${inputClass(false)} font-bold`}
            />
            <input
              type="text"
              value={sla.section.subtitle || ""}
              onChange={(e) =>
                onUpdateSection(sla.originalIndex, "subtitle", e.target.value)
              }
              placeholder="Direct Info Subtitle"
              className={inputClass(false)}
            />
            <input
              type="text"
              value={slaMeta.supportEmail || "support@saasnova.ai"}
              onChange={(e) =>
                onUpdateSection(sla.originalIndex, "meta", {
                  ...slaMeta,
                  supportEmail: e.target.value,
                })
              }
              placeholder="Support Inbox Email"
              className={inputClass(false)}
            />
            <input
              type="text"
              value={slaMeta.phone || "+1 (201) 755-5369"}
              onChange={(e) =>
                onUpdateSection(sla.originalIndex, "meta", {
                  ...slaMeta,
                  phone: e.target.value,
                })
              }
              placeholder="Support Phone"
              className={inputClass(false)}
            />
          </div>
        </section>
      )}

      {portal && (
        <section className="p-5 rounded-xl bg-white border border-slate-200/85 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-[#0F1923]">
              2. Support Request Form Header
            </h3>
            <InlineSectionSaveButton
              dirty={
                JSON.stringify(portal.section) !==
                JSON.stringify(portalSaved || {})
              }
              saving={savingSectionKey === `section-${portal.section.id}`}
              onSave={() =>
                onSaveSection(portal.section.id, portal.originalIndex)
              }
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={portal.section.headline || "Submit a Request"}
              onChange={(e) =>
                onUpdateSection(portal.originalIndex, "headline", e.target.value)
              }
              placeholder="Form Headline"
              className={`${inputClass(false)} font-bold`}
            />
            <input
              type="text"
              value={portal.section.subtitle || ""}
              onChange={(e) =>
                onUpdateSection(portal.originalIndex, "subtitle", e.target.value)
              }
              placeholder="Form Subtitle"
              className={inputClass(false)}
            />
          </div>
        </section>
      )}
    </div>
  );
}
