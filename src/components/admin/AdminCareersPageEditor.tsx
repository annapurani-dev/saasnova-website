"use client";

import { useState } from "react";
import { Image as ImageIcon, Plus, Save, Trash2, X } from "lucide-react";
import type { AdminCareerRoleItem, PageSectionItem } from "@/types/admin";

const inputClass = (dirty: boolean) =>
  `w-full px-3 py-2 text-xs rounded-lg border focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition ${
    dirty
      ? "border-amber-400 bg-amber-50/45 ring-1 ring-amber-300/70"
      : "border-slate-200 bg-white hover:border-slate-300"
  }`;

function emptyRoleDraft(order: number): Omit<AdminCareerRoleItem, "id" | "slug"> {
  return {
    code: "SAASNOVA ROLE",
    shortRegion: "Remote · Global",
    title: "New Partner Operator Role",
    fullTitle: "SaaSNova New Partner Operator Role",
    applyOption: "New Partner Operator Role",
    cardLocation: "Remote",
    detailLocation: "Remote",
    workMode: "Remote · Flexible Hours",
    ecosystems: ["AWS"],
    cardSummary: "Own cloud marketplace execution, co-sell deals, and partner pipeline.",
    aboutRole: "Embedded execution role working directly with B2B SaaS clients and hyperscaler field teams.",
    ownership: [
      {
        title: "Core Execution",
        bullets: [
          "Drive daily AWS Partner Central & ACE deal registration.",
          "Lead weekly partner pipeline cadence with client sales teams.",
        ],
      },
    ],
    whoYouAreIntro: "We are looking for a hands-on operator who thrives on shipping real pipeline.",
    whoYouAre: [
      "Experience working across AWS Marketplace or cloud alliances.",
      "High-ownership mindset with strong written communication.",
    ],
    whoYouAreOutro: "",
    workEnvironment: undefined,
    whatYouWillGain: [
      {
        label: "Direct Hyperscaler Exposure",
        description: "Collaborate daily with cloud leadership and enterprise founders.",
      },
    ],
    howToApply: "Apply directly using the application form or message Jen Dawson on LinkedIn.",
    accent: "sky",
    status: "published",
    sortOrder: order,
  };
}

export default function AdminCareersPageEditor({
  roles,
  openRolesSection,
  savedOpenRolesSection,
  bottomCtaSection,
  savedBottomCtaSection,
  heroImageUrl,
  onUpdateOpenRolesSection,
  onUpdateBottomCtaSection,
  onSaveSection,
  onPickBottomAvatar,
  onCreateRole,
  onUpdateRole,
  onDeleteRole,
  savingSectionKey,
}: {
  roles: AdminCareerRoleItem[];
  openRolesSection?: PageSectionItem;
  savedOpenRolesSection?: PageSectionItem;
  bottomCtaSection?: PageSectionItem;
  savedBottomCtaSection?: PageSectionItem;
  heroImageUrl?: string;
  onUpdateOpenRolesSection: (field: keyof PageSectionItem, value: unknown) => void;
  onUpdateBottomCtaSection: (field: keyof PageSectionItem, value: unknown) => void;
  onSaveSection: (sectionId: string) => void;
  onPickBottomAvatar: () => void;
  onCreateRole: (payload: Omit<AdminCareerRoleItem, "id" | "slug">) => Promise<AdminCareerRoleItem | null>;
  onUpdateRole: (id: string, payload: Partial<AdminCareerRoleItem>) => Promise<boolean>;
  onDeleteRole: (id: string) => Promise<boolean>;
  savingSectionKey?: string | null;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isCreating, setIsCreating] = useState(false);
  const [draftRole, setDraftRole] = useState<Omit<AdminCareerRoleItem, "id" | "slug"> | null>(null);
  const [savingRole, setSavingRole] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const safeIdx = Math.min(selectedIdx, Math.max(0, roles.length - 1));
  const selectedRole = isCreating ? null : roles[safeIdx];
  const [editingRole, setEditingRole] = useState<AdminCareerRoleItem | null>(null);

  const currentRole: Omit<AdminCareerRoleItem, "id" | "slug"> | null = isCreating
    ? draftRole
    : editingRole && selectedRole && editingRole.id === selectedRole.id
    ? editingRole
    : selectedRole;

  const bottomMeta = (bottomCtaSection?.meta || {}) as Record<string, string | undefined>;
  const savedBottomMeta = (savedBottomCtaSection?.meta || {}) as Record<string, string | undefined>;
  const isRolesHeaderDirty =
    JSON.stringify(openRolesSection || {}) !== JSON.stringify(savedOpenRolesSection || {});
  const isBottomDirty =
    JSON.stringify(bottomCtaSection || {}) !== JSON.stringify(savedBottomCtaSection || {});

  const patchRole = (patch: Partial<Omit<AdminCareerRoleItem, "id" | "slug">>) => {
    if (isCreating && draftRole) {
      setDraftRole({ ...draftRole, ...patch });
    } else if (selectedRole) {
      const base =
        editingRole && editingRole.id === selectedRole.id ? editingRole : selectedRole;
      setEditingRole({ ...base, ...patch });
    }
  };

  const handleSaveRoleClick = async () => {
    setSavingRole(true);
    try {
      if (isCreating && draftRole) {
        const created = await onCreateRole(draftRole);
        if (created) {
          setIsCreating(false);
          setDraftRole(null);
          setSelectedIdx(roles.length);
        }
      } else if (editingRole) {
        const ok = await onUpdateRole(editingRole.id, editingRole);
        if (ok) setEditingRole(null);
      }
    } finally {
      setSavingRole(false);
    }
  };

  const roleHasLocalEdits = Boolean(
    isCreating || (editingRole && selectedRole && editingRole.id === selectedRole.id)
  );

  return (
    <div className="space-y-4">
      {/* 1. Open Positions Header */}
      {openRolesSection && (
        <section
          id="cms-section-open-roles-header"
          className={`p-5 rounded-xl bg-white border space-y-3 scroll-mt-20 ${
            isRolesHeaderDirty
              ? "border-amber-400 ring-2 ring-amber-400/20"
              : "border-slate-200/85"
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-[#0F1923]">
              1. Open Positions Section Heading
            </h3>
            {isRolesHeaderDirty && (
              <button
                type="button"
                onClick={() => onSaveSection(openRolesSection.id)}
                disabled={savingSectionKey === `section-${openRolesSection.id}`}
                className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold cursor-pointer"
              >
                <Save className="w-3 h-3" />
                <span>Save Section</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Section Headline
              </label>
              <input
                type="text"
                value={openRolesSection.headline || ""}
                onChange={(e) => onUpdateOpenRolesSection("headline", e.target.value)}
                className={`${inputClass(
                  (openRolesSection.headline || "") !==
                    (savedOpenRolesSection?.headline || "")
                )} font-bold`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Section Subtitle
              </label>
              <input
                type="text"
                value={openRolesSection.subtitle || ""}
                onChange={(e) => onUpdateOpenRolesSection("subtitle", e.target.value)}
                className={inputClass(
                  (openRolesSection.subtitle || "") !==
                    (savedOpenRolesSection?.subtitle || "")
                )}
              />
            </div>
          </div>
        </section>
      )}

      {/* 2. Open Roles Manager (Add / Edit / Publish / Delete DB Roles) */}
      <section
        id="cms-section-careers-roles"
        className="p-5 rounded-xl bg-white border border-slate-200/85 space-y-4 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-[#0F1923]">
              2. Open Positions Registry ({roles.length} Roles)
            </h3>
            <p className="text-xs text-slate-500">
              Add, edit, publish/draft, or delete open roles displayed live on /careers.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsCreating(true);
              setDraftRole(emptyRoleDraft(roles.length + 1));
              setEditingRole(null);
            }}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Role</span>
          </button>
        </div>

        {/* Role Selector Strip */}
        <div className="flex flex-wrap gap-1.5">
          {roles.map((r, idx) => {
            const active = !isCreating && idx === safeIdx;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setDraftRole(null);
                  setEditingRole(null);
                  setConfirmDeleteId(null);
                  setSelectedIdx(idx);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? "bg-[#0F1923] text-white border-[#0F1923]"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-[#F5F7FB]"
                }`}
              >
                <span>{r.title}</span>
                {r.status !== "published" && (
                  <span className="px-1.5 py-0.5 rounded text-[9.5px] bg-amber-100 text-amber-800 uppercase">
                    {r.status}
                  </span>
                )}
              </button>
            );
          })}
          {isCreating && (
            <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#008BF8]/10 text-[#008BF8] border border-[#008BF8]">
              + Creating New Role
            </span>
          )}
        </div>

        {currentRole ? (
          <div className="p-4 rounded-xl border border-slate-200/80 bg-[#F5F7FB]/55 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#0F1923]">
                  {isCreating ? "New Open Position" : currentRole.title}
                </span>
                <select
                  value={currentRole.status}
                  onChange={(e) =>
                    patchRole({
                      status: e.target.value as AdminCareerRoleItem["status"],
                    })
                  }
                  className="h-7 rounded-md border border-slate-200 px-2 text-[11px] font-semibold bg-white cursor-pointer"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
                <select
                  value={currentRole.accent}
                  onChange={(e) =>
                    patchRole({
                      accent: e.target.value as AdminCareerRoleItem["accent"],
                    })
                  }
                  className="h-7 rounded-md border border-slate-200 px-2 text-[11px] font-semibold bg-white cursor-pointer"
                >
                  <option value="sky">Sky Accent</option>
                  <option value="pink">Pink Accent</option>
                  <option value="amber">Amber Accent</option>
                  <option value="slate">Slate Accent</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                {!isCreating && selectedRole && (
                  confirmDeleteId === selectedRole.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          const targetId = selectedRole.id;
                          setConfirmDeleteId(null);
                          const ok = await onDeleteRole(targetId);
                          if (ok) {
                            setEditingRole(null);
                            setSelectedIdx(Math.max(0, safeIdx - 1));
                          }
                        }}
                        className="h-7 px-2.5 rounded bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="h-7 px-2 rounded border border-slate-200 bg-white text-[11px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedRole.id)}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete Role</span>
                    </button>
                  )
                )}

                {isCreating && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreating(false);
                      setDraftRole(null);
                    }}
                    className="h-7 px-2.5 rounded border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                )}

                {roleHasLocalEdits && (
                  <button
                    type="button"
                    disabled={savingRole}
                    onClick={() => void handleSaveRoleClick()}
                    className="inline-flex items-center gap-1 h-7.5 px-3 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3 h-3" />
                    <span>{savingRole ? "Saving..." : isCreating ? "Create Role" : "Save Role"}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Core Role Fields */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Card Title
                </label>
                <input
                  type="text"
                  value={currentRole.title}
                  onChange={(e) => patchRole({ title: e.target.value })}
                  className={`${inputClass(false)} font-bold`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Full Role Title (Detail Pane)
                </label>
                <input
                  type="text"
                  value={currentRole.fullTitle}
                  onChange={(e) => patchRole({ fullTitle: e.target.value })}
                  className={inputClass(false)}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Application Role Option
                </label>
                <input
                  type="text"
                  value={currentRole.applyOption}
                  onChange={(e) => patchRole({ applyOption: e.target.value })}
                  className={inputClass(false)}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Category Code / Eyebrow
                </label>
                <input
                  type="text"
                  value={currentRole.code}
                  onChange={(e) => patchRole({ code: e.target.value })}
                  className={inputClass(false)}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Card Location Pill
                </label>
                <input
                  type="text"
                  value={currentRole.cardLocation}
                  onChange={(e) => patchRole({ cardLocation: e.target.value })}
                  className={inputClass(false)}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Work Mode &amp; Schedule
                </label>
                <input
                  type="text"
                  value={currentRole.workMode}
                  onChange={(e) => patchRole({ workMode: e.target.value })}
                  className={inputClass(false)}
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Card Summary
                </label>
                <input
                  type="text"
                  value={currentRole.cardSummary}
                  onChange={(e) => patchRole({ cardSummary: e.target.value })}
                  className={inputClass(false)}
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  About This Role
                </label>
                <textarea
                  rows={2}
                  value={currentRole.aboutRole}
                  onChange={(e) => patchRole({ aboutRole: e.target.value })}
                  className={inputClass(false)}
                />
              </div>
            </div>

            {/* Ownership Groups */}
            <div className="space-y-2 pt-2 border-t border-slate-200/70">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  Ownership &amp; Responsibilities ({currentRole.ownership.length} Groups)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    patchRole({
                      ownership: [
                        ...currentRole.ownership,
                        { title: "New Responsibility", bullets: ["Responsibility detail..."] },
                      ],
                    })
                  }
                  className="text-[11px] font-semibold text-[#008BF8] hover:underline cursor-pointer"
                >
                  + Add Ownership Group
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {currentRole.ownership.map((grp, gIdx) => (
                  <div
                    key={gIdx}
                    className="p-3 rounded-lg bg-white border border-slate-200 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={grp.title}
                        onChange={(e) => {
                          const next = [...currentRole.ownership];
                          next[gIdx] = { ...grp, title: e.target.value };
                          patchRole({ ownership: next });
                        }}
                        className="flex-1 px-2.5 py-1 text-xs font-bold rounded border border-slate-200"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          patchRole({
                            ownership: currentRole.ownership.filter((_, i) => i !== gIdx),
                          })
                        }
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Remove group"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {grp.bullets.map((b, bIdx) => (
                      <div key={bIdx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={b}
                          onChange={(e) => {
                            const next = [...currentRole.ownership];
                            const bullets = [...grp.bullets];
                            bullets[bIdx] = e.target.value;
                            next[gIdx] = { ...grp, bullets };
                            patchRole({ ownership: next });
                          }}
                          className="flex-1 px-2.5 py-1 text-[11.5px] rounded border border-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...currentRole.ownership];
                            next[gIdx] = {
                              ...grp,
                              bullets: grp.bullets.filter((_, i) => i !== bIdx),
                            };
                            patchRole({ ownership: next });
                          }}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        const next = [...currentRole.ownership];
                        next[gIdx] = {
                          ...grp,
                          bullets: [...grp.bullets, "New responsibility item..."],
                        };
                        patchRole({ ownership: next });
                      }}
                      className="text-[11px] font-semibold text-[#008BF8] hover:underline cursor-pointer"
                    >
                      + Add Bullet
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Who You Are + What You'll Gain */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200/70">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Who You Are ({currentRole.whoYouAre.length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      patchRole({
                        whoYouAre: [...currentRole.whoYouAre, "Candidate qualification..."],
                      })
                    }
                    className="text-[11px] font-semibold text-[#008BF8] hover:underline cursor-pointer"
                  >
                    + Add Requirement
                  </button>
                </div>
                {currentRole.whoYouAre.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => {
                        const next = [...currentRole.whoYouAre];
                        next[idx] = e.target.value;
                        patchRole({ whoYouAre: next });
                      }}
                      className="flex-1 px-2.5 py-1.5 text-[11.5px] rounded border border-slate-200 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        patchRole({
                          whoYouAre: currentRole.whoYouAre.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    What You Will Gain ({currentRole.whatYouWillGain.length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      patchRole({
                        whatYouWillGain: [
                          ...currentRole.whatYouWillGain,
                          { label: "Benefit Title", description: "Detail..." },
                        ],
                      })
                    }
                    className="text-[11px] font-semibold text-[#008BF8] hover:underline cursor-pointer"
                  >
                    + Add Benefit
                  </button>
                </div>
                {currentRole.whatYouWillGain.map((g, idx) => (
                  <div key={idx} className="p-2 rounded bg-white border border-slate-200 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={g.label}
                        onChange={(e) => {
                          const next = [...currentRole.whatYouWillGain];
                          next[idx] = { ...g, label: e.target.value };
                          patchRole({ whatYouWillGain: next });
                        }}
                        className="flex-1 px-2 py-1 text-[11.5px] font-bold rounded border border-slate-200"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          patchRole({
                            whatYouWillGain: currentRole.whatYouWillGain.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={g.description}
                      onChange={(e) => {
                        const next = [...currentRole.whatYouWillGain];
                        next[idx] = { ...g, description: e.target.value };
                        patchRole({ whatYouWillGain: next });
                      }}
                      className="w-full px-2 py-1 text-[11px] rounded border border-slate-200"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-4 text-center">
            No open roles defined yet. Click &ldquo;Add New Role&rdquo; above.
          </p>
        )}
      </section>

      {/* 3. Open Application Bottom CTA */}
      {bottomCtaSection && (
        <section
          id="cms-section-open-application"
          className={`p-5 rounded-xl bg-white border space-y-3 scroll-mt-20 ${
            isBottomDirty
              ? "border-amber-400 ring-2 ring-amber-400/20"
              : "border-slate-200/85"
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-[#0F1923]">
              3. Open Application Bottom Quote &amp; CTA
            </h3>
            {isBottomDirty && (
              <button
                type="button"
                onClick={() => onSaveSection(bottomCtaSection.id)}
                disabled={savingSectionKey === `section-${bottomCtaSection.id}`}
                className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold cursor-pointer"
              >
                <Save className="w-3 h-3" />
                <span>Save Section</span>
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <button
              type="button"
              onClick={onPickBottomAvatar}
              className="p-2.5 rounded-xl border-2 border-dashed border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] flex items-center gap-3 cursor-pointer shrink-0"
            >
              <div className="w-12 h-12 rounded-full border border-slate-200 bg-white overflow-hidden flex items-center justify-center">
                {bottomCtaSection.imageUrl || heroImageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={bottomCtaSection.imageUrl || heroImageUrl || "/media/headshots/jen-dawson-avatar-full.jpg"}
                    alt="Author Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <div className="text-left">
                <span className="text-[11px] font-bold text-[#0F1923] block">
                  Quote Avatar
                </span>
                <span className="text-[10.5px] font-semibold text-[#008BF8]">
                  Pick from Vault
                </span>
              </div>
            </button>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
              <input
                type="text"
                value={bottomCtaSection.headline || ""}
                onChange={(e) => onUpdateBottomCtaSection("headline", e.target.value)}
                placeholder="Bottom CTA Headline"
                className={`${inputClass(
                  (bottomCtaSection.headline || "") !==
                    (savedBottomCtaSection?.headline || "")
                )} font-bold md:col-span-2`}
              />
              <textarea
                rows={2}
                value={bottomCtaSection.body || bottomCtaSection.subtitle || ""}
                onChange={(e) => onUpdateBottomCtaSection("body", e.target.value)}
                placeholder="Founder Quote..."
                className={`${inputClass(
                  (bottomCtaSection.body || "") !==
                    (savedBottomCtaSection?.body || "")
                )} md:col-span-2`}
              />
              <input
                type="text"
                value={bottomMeta.authorName || "Jen Dawson"}
                onChange={(e) =>
                  onUpdateBottomCtaSection("meta", {
                    ...bottomMeta,
                    authorName: e.target.value,
                  })
                }
                placeholder="Author Name"
                className={inputClass(
                  (bottomMeta.authorName || "") !==
                    (savedBottomMeta.authorName || "")
                )}
              />
              <input
                type="text"
                value={bottomMeta.authorRole || "Founder & CEO, SaaSNova"}
                onChange={(e) =>
                  onUpdateBottomCtaSection("meta", {
                    ...bottomMeta,
                    authorRole: e.target.value,
                  })
                }
                placeholder="Author Role"
                className={inputClass(
                  (bottomMeta.authorRole || "") !==
                    (savedBottomMeta.authorRole || "")
                )}
              />
              <input
                type="text"
                value={bottomCtaSection.ctaText || "Apply Open Application"}
                onChange={(e) => onUpdateBottomCtaSection("ctaText", e.target.value)}
                placeholder="Button Label"
                className={inputClass(
                  (bottomCtaSection.ctaText || "") !==
                    (savedBottomCtaSection?.ctaText || "")
                )}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={bottomMeta.email || "operations@saasnova.ai"}
                  onChange={(e) =>
                    onUpdateBottomCtaSection("meta", {
                      ...bottomMeta,
                      email: e.target.value,
                    })
                  }
                  placeholder="Contact Email"
                  className={inputClass(
                    (bottomMeta.email || "") !== (savedBottomMeta.email || "")
                  )}
                />
                <input
                  type="text"
                  value={bottomMeta.phone || "+1 (201) 755-5369"}
                  onChange={(e) =>
                    onUpdateBottomCtaSection("meta", {
                      ...bottomMeta,
                      phone: e.target.value,
                    })
                  }
                  placeholder="Phone"
                  className={inputClass(
                    (bottomMeta.phone || "") !== (savedBottomMeta.phone || "")
                  )}
                />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
