"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { AnnouncementItem, AnnouncementStripConfig } from "@/types/admin";
import AnnouncementBannerCarousel from "@/components/AnnouncementBannerCarousel";

interface AdminAnnouncementsManagerViewProps {
  announcementConfig: AnnouncementStripConfig;
  isDirty?: boolean;
  onUpdateAnnouncement: (
    updater: (prev: AnnouncementStripConfig) => AnnouncementStripConfig
  ) => void;
  onSave: () => void;
  onDiscard?: () => void;
}

function getNormalizedItems(config: AnnouncementStripConfig): AnnouncementItem[] {
  if (Array.isArray(config.items) && config.items.length > 0) {
    return config.items;
  }
  if (config.text || config.badge || config.linkText || config.linkUrl) {
    return [
      {
        id: config.activeId || "ann-starter-bundle",
        badge: config.badge || "",
        text: config.text || "",
        linkText: config.linkText || "",
        linkUrl: config.linkUrl || "",
        enabled: config.enabled ?? true,
        openInNewTab: true,
      },
    ];
  }
  return [];
}

function buildSyncedConfig(
  items: AnnouncementItem[],
  masterEnabled: boolean
): AnnouncementStripConfig {
  const firstVisible = items.find((item) => item.enabled) || items[0] || undefined;

  return {
    enabled: masterEnabled && items.some((i) => i.enabled),
    badge: firstVisible?.badge ?? "",
    text: firstVisible?.text ?? "",
    linkText: firstVisible?.linkText ?? "",
    linkUrl: firstVisible?.linkUrl ?? "",
    activeId: firstVisible?.id,
    items,
  };
}

export default function AdminAnnouncementsManagerView({
  announcementConfig,
  isDirty = false,
  onUpdateAnnouncement,
  onSave,
  onDiscard,
}: AdminAnnouncementsManagerViewProps) {
  const items = getNormalizedItems(announcementConfig);
  const visibleItems = announcementConfig.enabled
    ? items.filter((i) => i.enabled)
    : [];

  // Add / Edit Modal State (null = closed; editingId null = Add New empty modal)
  const [modalState, setModalState] = useState<{
    editingId: string | null;
    badge: string;
    text: string;
    linkText: string;
    linkUrl: string;
    openInNewTab: boolean;
    enabled: boolean;
  } | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const openAddModal = () => {
    setValidationError(null);
    setModalState({
      editingId: null,
      badge: "",
      text: "",
      linkText: "",
      linkUrl: "",
      openInNewTab: true,
      enabled: true,
    });
  };

  const openEditModal = (item: AnnouncementItem) => {
    setValidationError(null);
    setModalState({
      editingId: item.id,
      badge: item.badge,
      text: item.text,
      linkText: item.linkText,
      linkUrl: item.linkUrl,
      openInNewTab: item.openInNewTab ?? true,
      enabled: item.enabled,
    });
  };

  const applyListChange = (
    nextItems: AnnouncementItem[],
    nextMasterEnabled: boolean
  ) => {
    onUpdateAnnouncement(() => buildSyncedConfig(nextItems, nextMasterEnabled));
  };

  const handleToggleMaster = (checked: boolean) => {
    if (checked && items.length > 0 && !items.some((i) => i.enabled)) {
      const nextItems = items.map((i, idx) =>
        idx === 0 ? { ...i, enabled: true } : i
      );
      applyListChange(nextItems, true);
      return;
    }
    applyListChange(items, checked);
  };

  const handleToggleItemVisible = (id: string) => {
    const nextItems = items.map((i) =>
      i.id === id ? { ...i, enabled: !i.enabled } : i
    );
    const anyVisible = nextItems.some((i) => i.enabled);
    applyListChange(nextItems, anyVisible ? true : false);
  };

  const handleDuplicate = (item: AnnouncementItem) => {
    const copy: AnnouncementItem = {
      ...item,
      id: `ann-${Date.now().toString().slice(-5)}`,
      text: `${item.text} (Copy)`,
      enabled: false,
    };
    const idx = items.findIndex((i) => i.id === item.id);
    const nextItems = [...items];
    nextItems.splice(idx + 1, 0, copy);
    applyListChange(nextItems, announcementConfig.enabled);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const nextItems = [...items];
    const [moved] = nextItems.splice(index, 1);
    nextItems.splice(target, 0, moved);
    applyListChange(nextItems, announcementConfig.enabled);
  };

  const handleDelete = (id: string) => {
    const nextItems = items.filter((i) => i.id !== id);
    const anyVisible = nextItems.some((i) => i.enabled);
    applyListChange(nextItems, anyVisible ? announcementConfig.enabled : false);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalState) return;
    setValidationError(null);

    if (!modalState.text.trim()) {
      setValidationError("Please enter the Announcement Message.");
      return;
    }

    if (modalState.editingId) {
      const updatedItem: AnnouncementItem = {
        id: modalState.editingId,
        badge: modalState.badge.trim(),
        text: modalState.text.trim(),
        linkText: modalState.linkText.trim(),
        linkUrl: modalState.linkUrl.trim(),
        enabled: modalState.enabled,
        openInNewTab: modalState.openInNewTab,
      };
      const nextItems = items.map((i) =>
        i.id === modalState.editingId ? updatedItem : i
      );
      const anyVisible = nextItems.some((i) => i.enabled);
      applyListChange(
        nextItems,
        updatedItem.enabled ? true : anyVisible ? announcementConfig.enabled : false
      );
    } else {
      const created: AnnouncementItem = {
        id: `ann-${Date.now().toString().slice(-5)}`,
        badge: modalState.badge.trim(),
        text: modalState.text.trim(),
        linkText: modalState.linkText.trim(),
        linkUrl: modalState.linkUrl.trim(),
        enabled: modalState.enabled,
        openInNewTab: modalState.openInNewTab,
      };
      const nextItems = [created, ...items];
      applyListChange(
        nextItems,
        created.enabled ? true : announcementConfig.enabled
      );
    }

    setModalState(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* ── TOP ACTION & TITLE BAR ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl bg-white border border-slate-200/85">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-8 h-8 rounded-lg bg-[#008BF8]/10 text-[#008BF8] flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F1923] tracking-tight">
              Homepage Announcements
            </h2>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#008BF8]/10 text-[#008BF8]">
              {items.length} Total
            </span>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                visibleItems.length > 0
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {visibleItems.length > 0
                ? `${visibleItems.length} Visible on Homepage`
                : "Hidden on Homepage"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Add, edit, duplicate, reorder, and toggle one or multiple announcements live at the top of the homepage at the same time.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#008BF8] hover:border-[#008BF8] hover:bg-[#F5F7FB] transition whitespace-nowrap shrink-0"
            title="Preview live homepage announcement strips"
          >
            <span>Preview Live</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </Link>

          {isDirty && onDiscard && (
            <button
              type="button"
              onClick={onDiscard}
              className="inline-flex items-center justify-center h-9 px-3 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-900 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              Discard
            </button>
          )}

          <button
            type="button"
            onClick={onSave}
            className={`inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
              isDirty
                ? "bg-amber-500 hover:bg-amber-600 text-white ring-2 ring-amber-300/70"
                : "bg-[#008BF8] hover:bg-[#0077D6] text-white"
            }`}
          >
            <Save className="w-3.5 h-3.5 shrink-0" />
            <span>Save Announcements</span>
          </button>
        </div>
      </div>

      {/* ── MASTER VISIBILITY TOGGLE + LIVE SINGLE TICKER STRIP PREVIEW ── */}
      <div
        className={`p-5 sm:p-6 rounded-2xl bg-white border shadow-2xs space-y-4 ${
          isDirty ? "border-amber-400 ring-2 ring-amber-400/20" : "border-slate-200/80"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Live Homepage Strip Preview ({visibleItems.length} Active)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              1 visible item stays centered; 2+ visible items slide automatically one after another inside a single strip (pauses on hover).
            </p>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer self-start sm:self-center">
            <span className="text-xs font-semibold text-slate-700">
              {announcementConfig.enabled ? "Strip Enabled" : "Strip Hidden"}
            </span>
            <span className="relative inline-flex items-center">
              <input
                type="checkbox"
                checked={Boolean(announcementConfig.enabled)}
                onChange={(e) => handleToggleMaster(e.target.checked)}
                className="sr-only peer"
              />
              <span className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#008BF8]" />
            </span>
          </label>
        </div>

        {visibleItems.length > 0 ? (
          <div className="w-full border rounded-xl border-slate-200 bg-white shadow-2xs overflow-hidden">
            <AnnouncementBannerCarousel
              items={visibleItems}
              interactiveLinks={false}
              intervalMs={4000}
            />
          </div>
        ) : (
          <div className="p-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-center text-xs text-slate-400">
            No announcements are currently visible on the homepage. Toggle &ldquo;Visible&rdquo; on any announcement below.
          </div>
        )}
      </div>

      {/* ── ANNOUNCEMENTS LIST (ADD / EDIT / DELETE / DUPLICATE / REORDER / MULTI-VISIBLE) ── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              All Announcements ({items.length})
            </h3>
            <p className="text-xs text-slate-500">
              Turn on one or multiple announcements to display them simultaneously on the live homepage.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold shadow-2xs transition cursor-pointer self-start sm:self-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Announcement</span>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-xl">
            No announcements yet. Click &ldquo;Add Announcement&rdquo; above to create one.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item, idx) => {
              const isVisibleLive = Boolean(announcementConfig.enabled && item.enabled);
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border transition flex flex-col md:flex-row md:items-center justify-between gap-3.5 ${
                    isVisibleLive
                      ? "border-[#008BF8]/50 bg-sky-50/25"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isVisibleLive ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Visible on Site</span>
                        </span>
                      ) : item.enabled ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                          Queued (Master Off)
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">
                          Hidden / Draft
                        </span>
                      )}

                      {item.badge && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-200">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                      {item.text}
                    </p>

                    {(item.linkText || item.linkUrl) && (
                      <p className="text-[11px] text-slate-500 font-mono truncate">
                        CTA: {item.linkText || "View"} → {item.linkUrl || "No link set"}
                      </p>
                    )}
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleToggleItemVisible(item.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition cursor-pointer ${
                        item.enabled
                          ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                          : "bg-slate-50 hover:bg-sky-50 text-slate-600 hover:text-[#008BF8] border-slate-200 hover:border-[#008BF8]"
                      }`}
                      title={
                        item.enabled
                          ? "Hide this announcement from homepage"
                          : "Show this announcement on homepage"
                      }
                    >
                      {item.enabled ? (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 disabled:opacity-35 transition cursor-pointer disabled:cursor-not-allowed"
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 disabled:opacity-35 transition cursor-pointer disabled:cursor-not-allowed"
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDuplicate(item)}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-[#008BF8] hover:border-[#008BF8] transition cursor-pointer"
                      title="Duplicate announcement"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#008BF8] text-xs font-semibold text-slate-700 hover:text-[#008BF8] transition cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Delete announcement"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── ADD / EDIT ANNOUNCEMENT STUDIO MODAL (EMPTY ON ADD NEW + LIVE STRIP PREVIEW) ── */}
      {modalState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/55 backdrop-blur-xs animate-in fade-in duration-150">
          <form
            onSubmit={handleSaveModal}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#008BF8] flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  {modalState.editingId ? "Edit Announcement" : "Add New Announcement"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalState(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              {validationError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {validationError}
                </div>
              )}

              {/* Live Strip Preview Inside Modal */}
              <div className="p-3.5 rounded-xl bg-[#F5F7FB] border border-slate-200/80 space-y-2">
                <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-500 block">
                  Live Homepage Strip Preview
                </span>
                <div className="w-full border rounded-lg border-slate-200 bg-white overflow-hidden">
                  <AnnouncementBannerCarousel
                    items={[
                      {
                        id: "modal-preview",
                        badge: modalState.badge,
                        text:
                          modalState.text ||
                          "Your announcement headline appears here...",
                        linkText: modalState.linkText,
                        linkUrl: modalState.linkUrl,
                      },
                    ]}
                    interactiveLinks={false}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={modalState.badge}
                    onChange={(e) =>
                      setModalState({ ...modalState, badge: e.target.value })
                    }
                    placeholder="e.g. NEW LAUNCH or EVENT"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Action Button Label
                  </label>
                  <input
                    type="text"
                    value={modalState.linkText}
                    onChange={(e) =>
                      setModalState({ ...modalState, linkText: e.target.value })
                    }
                    placeholder="e.g. View Bundle or Register"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Announcement Message <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={modalState.text}
                  onChange={(e) =>
                    setModalState({ ...modalState, text: e.target.value })
                  }
                  placeholder="e.g. SaaSNova × SaaSiFy: First AWS Partner Starter Bundle."
                  className="w-full px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target URL (Route or External Link)
                </label>
                <input
                  type="text"
                  value={modalState.linkUrl}
                  onChange={(e) =>
                    setModalState({ ...modalState, linkUrl: e.target.value })
                  }
                  placeholder="e.g. https://calendly.com/... or /solutions/storefront"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm font-mono rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={modalState.openInNewTab}
                    onChange={(e) =>
                      setModalState({ ...modalState, openInNewTab: e.target.checked })
                    }
                    className="rounded border-slate-300 text-[#008BF8]"
                  />
                  <span>Open target URL in new tab</span>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={modalState.enabled}
                    onChange={(e) =>
                      setModalState({ ...modalState, enabled: e.target.checked })
                    }
                    className="rounded border-slate-300 text-[#008BF8]"
                  />
                  <span>Visible on Homepage</span>
                </label>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-end gap-2.5 bg-slate-50/60 shrink-0">
              <button
                type="button"
                onClick={() => setModalState(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs sm:text-sm font-bold shadow-2xs transition cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>
                  {modalState.editingId ? "Save Announcement" : "Add Announcement"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
