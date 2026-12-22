"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Save, Trash2 } from "lucide-react";
import type { GlobalHeaderConfig, NavChildLink, NavLinkItem } from "@/types/admin";
import { mergeNavLinks } from "@/lib/navLinks";

const inputClass =
  "w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white hover:border-slate-300 focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition";

interface AdminNavMenuEditorProps {
  headerConfig?: GlobalHeaderConfig;
  savedHeaderConfig?: GlobalHeaderConfig;
  onChange: (updater: (prev: GlobalHeaderConfig) => GlobalHeaderConfig) => void;
  onSave: () => void;
  saving?: boolean;
}

export default function AdminNavMenuEditor({
  headerConfig,
  savedHeaderConfig,
  onChange,
  onSave,
  saving = false,
}: AdminNavMenuEditorProps) {
  const links = mergeNavLinks(headerConfig?.navLinks);
  const savedLinks = mergeNavLinks(savedHeaderConfig?.navLinks);
  const isDirty =
    savedHeaderConfig !== undefined &&
    (JSON.stringify(links) !== JSON.stringify(savedLinks) ||
      headerConfig?.ctaButtonText !== savedHeaderConfig.ctaButtonText ||
      headerConfig?.ctaButtonUrl !== savedHeaderConfig.ctaButtonUrl);

  const setLinks = (next: NavLinkItem[]) =>
    onChange((prev) => ({ ...prev, navLinks: next }));

  const updateLink = (idx: number, patch: Partial<NavLinkItem>) =>
    setLinks(links.map((l, i) => (i === idx ? { ...l, ...patch } : l)));

  const moveLink = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= links.length) return;
    const next = [...links];
    [next[idx], next[target]] = [next[target], next[idx]];
    setLinks(next);
  };

  const updateChild = (idx: number, childIdx: number, patch: Partial<NavChildLink>) => {
    const children = (links[idx].children ?? []).map((c, i) =>
      i === childIdx ? { ...c, ...patch } : c
    );
    updateLink(idx, { children });
  };

  const removeChild = (idx: number, childIdx: number) =>
    updateLink(idx, {
      children: (links[idx].children ?? []).filter((_, i) => i !== childIdx),
    });

  const addChild = (idx: number) =>
    updateLink(idx, {
      children: [...(links[idx].children ?? []), { label: "New Item", description: "", href: "/" }],
    });

  return (
    <div
      id="cms-section-header-nav"
      className={`p-6 rounded-2xl bg-white border shadow-2xs space-y-4 scroll-mt-20 ${
        isDirty ? "border-amber-400 ring-2 ring-amber-400/20" : "border-slate-200/80"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Navigation Menu &amp; Header CTA
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Applies to both the desktop navbar and the mobile menu drawer.
          </p>
        </div>
        {isDirty && (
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">CTA Button Text</label>
          <input
            type="text"
            value={headerConfig?.ctaButtonText ?? ""}
            onChange={(e) => onChange((prev) => ({ ...prev, ctaButtonText: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">CTA Button Link</label>
          <input
            type="text"
            value={headerConfig?.ctaButtonUrl ?? ""}
            onChange={(e) => onChange((prev) => ({ ...prev, ctaButtonUrl: e.target.value }))}
            className={`${inputClass} font-mono`}
          />
        </div>
      </div>

      <div className="space-y-2.5">
        {links.map((link, idx) => (
          <div
            key={link.id}
            className={`rounded-xl border p-3 space-y-2 ${
              link.hidden ? "border-slate-200 bg-slate-50/70 opacity-70" : "border-slate-200 bg-[#F5F7FB]/60"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400 w-16 shrink-0">
                {link.id}
              </span>
              <input
                type="text"
                value={link.label}
                onChange={(e) => updateLink(idx, { label: e.target.value })}
                placeholder="Label"
                className={`${inputClass} flex-1 min-w-[120px] font-semibold`}
              />
              <input
                type="text"
                value={link.href}
                onChange={(e) => updateLink(idx, { href: e.target.value })}
                placeholder="Enter page route"
                className={`${inputClass} flex-1 min-w-[140px] font-mono`}
              />
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => moveLink(idx, -1)}
                  disabled={idx === 0}
                  title="Move up"
                  className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:text-[#008BF8] disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveLink(idx, 1)}
                  disabled={idx === links.length - 1}
                  title="Move down"
                  className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:text-[#008BF8] disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateLink(idx, { hidden: !link.hidden })}
                  title={link.hidden ? "Show in menu" : "Hide from menu"}
                  className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:text-[#008BF8] cursor-pointer"
                >
                  {link.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {link.children && (
              <div className="pl-4 sm:pl-[4.5rem] space-y-1.5">
                {link.children.map((child, childIdx) => (
                  <div key={childIdx} className="grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_1fr_auto] gap-1.5">
                    <input
                      type="text"
                      value={child.label}
                      onChange={(e) => updateChild(idx, childIdx, { label: e.target.value })}
                      placeholder="Dropdown label"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={child.description ?? ""}
                      onChange={(e) => updateChild(idx, childIdx, { description: e.target.value })}
                      placeholder="Short description"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={child.href}
                      onChange={(e) => updateChild(idx, childIdx, { href: e.target.value })}
                      placeholder="Enter page route"
                      className={`${inputClass} font-mono`}
                    />
                    <button
                      type="button"
                      onClick={() => removeChild(idx, childIdx)}
                      title="Remove dropdown item"
                      className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addChild(idx)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#008BF8] hover:underline cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Add dropdown item
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
