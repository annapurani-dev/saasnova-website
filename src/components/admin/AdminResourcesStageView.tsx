"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Video,
  Award,
  Calendar,
  Newspaper,
  BookOpen,
  ExternalLink,
  Save,
  Layers,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { WebsitePageContent, PageSectionItem } from "@/types/admin";

interface AdminResourcesStageViewProps {
  activePage: WebsitePageContent;
  onUpdatePage: (field: keyof WebsitePageContent, value: any) => void;
  onUpdateSection: (sectionIndex: number, field: keyof PageSectionItem, value: any) => void;
  onSave: () => void;
  onNavigateToChannels: () => void;
  hideHeader?: boolean;
}

export default function AdminResourcesStageView({
  activePage,
  onUpdatePage,
  onUpdateSection,
  onSave,
  onNavigateToChannels,
  hideHeader = false,
}: AdminResourcesStageViewProps) {
  const [selectedChannelId, setSelectedChannelId] = useState<string>("channel-blog");

  const channelTabs = [
    { id: "channel-blog", label: "Blog & Guides", icon: FileText, desc: "Articles & Playbooks" },
    { id: "channel-show", label: "The Show", icon: Video, desc: "Video Episodes & Podcasts" },
    { id: "channel-case-studies", label: "Case Studies", icon: Award, desc: "Verified Client Proof" },
    { id: "channel-events", label: "Events & Summits", icon: Calendar, desc: "Schedule & Booths" },
    { id: "channel-news", label: "News & Press", icon: Newspaper, desc: "Media & Mentions" },
  ];

  // Find the section index in activePage.sections
  const activeSectionIndex = activePage.sections.findIndex((s) => s.id === selectedChannelId);
  const activeSection =
    activeSectionIndex >= 0
      ? activePage.sections[activeSectionIndex]
      : activePage.sections[0] || {
          id: selectedChannelId,
          name: "Channel",
          headline: "",
          subtitle: "",
          eyebrow: "",
        };

  // Find CTA section index
  const ctaSectionIndex = activePage.sections.findIndex((s) => s.id === "closing-cta");
  const ctaSection =
    ctaSectionIndex >= 0
      ? activePage.sections[ctaSectionIndex]
      : {
          id: "closing-cta",
          name: "Closing CTA",
          headline: "Ready to scale your cloud marketplace revenue?",
          subtitle: "Join 100+ enterprise ISVs co-selling with AWS, Azure, and Google Cloud.",
          ctaText: "Book Strategy Call",
          ctaLink: "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws",
        };

  return (
    <div className="space-y-5">
      {/* ── TOP ACTION BAR ── */}
      {!hideHeader && (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl bg-white border border-slate-200/85">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Resources &amp; Media Studio (/resources)
            </h2>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-[#008BF8] border border-sky-100">
              Page 11 of 12
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Edit the Hero Stage headline, manage Middle Stage channel names and descriptive subtitles, and configure the closing CTA.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
          <Link
            href="/resources"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#008BF8] hover:border-[#008BF8] hover:bg-sky-50/40 transition shadow-2xs whitespace-nowrap shrink-0"
            title="Open /resources in a new tab"
          >
            <span>Preview Live</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </Link>

          <button
            type="button"
            onClick={onSave}
            className="inline-flex items-center justify-center gap-2 h-10 px-4.5 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold shadow-[0_2px_8px_rgba(0,139,248,0.25)] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-4 h-4 shrink-0" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
      )}

      {/* ────────────────────────────────────────────────────────
          MODULE 1: RESOURCES HERO STAGE
          ──────────────────────────────────────────────────────── */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Hero Stage Settings</h3>
            <p className="text-xs text-slate-500">
              Main display title, eyebrow pill, and narrative lead for the /resources page.
            </p>
          </div>
          <span className="text-xs text-slate-400 font-mono">Stage 1</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Category Eyebrow Pill
            </label>
            <input
              type="text"
              value={activePage.heroEyebrow || "SaaSNova Media Network"}
              onChange={(e) => onUpdatePage("heroEyebrow", e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Page Route
            </label>
            <input
              type="text"
              disabled
              value="/resources"
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-500 font-mono"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Hero Main Headline (H1)
            </label>
            <input
              type="text"
              value={activePage.heroTitle}
              onChange={(e) => onUpdatePage("heroTitle", e.target.value)}
              className="w-full px-3.5 py-2.5 text-base sm:text-lg font-bold text-slate-900 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Hero Subtitle / Narrative Lead
            </label>
            <textarea
              rows={2}
              value={activePage.heroSubtitle}
              onChange={(e) => onUpdatePage("heroSubtitle", e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-700 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────
          MODULE 2: MIDDLE STAGE CHANNELS CONFIGURATION (NAMES & SUBTITLES)
          ──────────────────────────────────────────────────────── */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#008BF8]" />
              <span>Middle Stage Channels Presentation</span>
            </h3>
            <p className="text-xs text-slate-500">
              Configure the channel titles, narrative subtitles, and eyebrow pills displayed across the middle stage.
            </p>
          </div>
          <span className="text-xs text-slate-400 font-mono">Stage 2</span>
        </div>

        {/* 5 Channel Switcher Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {channelTabs.map((tab) => {
            const isSelected = selectedChannelId === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedChannelId(tab.id)}
                className={`p-3 rounded-xl text-left border transition cursor-pointer flex items-center gap-2.5 ${
                  isSelected
                    ? "bg-sky-50/80 border-[#008BF8] ring-2 ring-[#008BF8]/20 shadow-2xs"
                    : "bg-slate-50/60 border-slate-200 hover:bg-white text-slate-700"
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected ? "bg-[#008BF8] text-white" : "bg-white text-slate-400 border border-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="truncate">
                  <p className={`text-xs font-bold truncate ${isSelected ? "text-[#008BF8]" : "text-slate-900"}`}>
                    {tab.label}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">{tab.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Channel Metadata Editor */}
        {activeSectionIndex >= 0 ? (
          <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/40 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">
                  Editing: {activeSection.name}
                </span>
                <span className="text-[10.5px] font-mono text-slate-400">
                  ({activeSection.id})
                </span>
              </div>

              {/* Shortcut button to the standalone Resources Channels Studio */}
              <button
                type="button"
                onClick={onNavigateToChannels}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-[#008BF8] hover:bg-sky-50 hover:border-[#008BF8] transition shadow-2xs cursor-pointer"
                title="Go to dedicated sidebar tab to add, edit or delete articles/episodes"
              >
                <span>Manage Channel Articles/Episodes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Channel Name (sidebar &amp; mobile channel bar)
                </label>
                <input
                  type="text"
                  value={activeSection.name}
                  onChange={(e) => onUpdateSection(activeSectionIndex, "name", e.target.value)}
                  placeholder="Enter channel name"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-900 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Heading Pill (beside the channel heading)
                </label>
                <input
                  type="text"
                  value={activeSection.eyebrow || ""}
                  onChange={(e) => onUpdateSection(activeSectionIndex, "eyebrow", e.target.value)}
                  placeholder="Enter heading pill text"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm font-mono text-slate-800 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Channel Heading
                </label>
                <input
                  type="text"
                  value={activeSection.headline || ""}
                  onChange={(e) => onUpdateSection(activeSectionIndex, "headline", e.target.value)}
                  placeholder="Enter channel heading"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-900 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Channel Caption (under the name in the sidebar)
                </label>
                <textarea
                  rows={2}
                  value={activeSection.subtitle || ""}
                  onChange={(e) => onUpdateSection(activeSectionIndex, "subtitle", e.target.value)}
                  placeholder="Enter channel caption"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-700 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all leading-relaxed"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-center text-xs text-slate-400">
            Channel configuration loaded.
          </div>
        )}
      </div>

      {/* ────────────────────────────────────────────────────────
          MODULE 3: CLOSING CALL TO ACTION (CTA)
          ──────────────────────────────────────────────────────── */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Closing Call to Action (CTA)</h3>
            <p className="text-xs text-slate-500">
              Configure the bottom conversion banner displayed at the end of the /resources page.
            </p>
          </div>
          <span className="text-xs text-slate-400 font-mono">Stage 3</span>
        </div>

        {ctaSectionIndex >= 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                CTA Main Headline
              </label>
              <input
                type="text"
                value={ctaSection.headline || ""}
                onChange={(e) => onUpdateSection(ctaSectionIndex, "headline", e.target.value)}
                placeholder="Leave blank to use the site-wide Final CTA headline"
                className="w-full px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-900 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                CTA Subtitle / Supporting Paragraph
              </label>
              <textarea
                rows={2}
                value={ctaSection.subtitle || ""}
                onChange={(e) => onUpdateSection(ctaSectionIndex, "subtitle", e.target.value)}
                placeholder="Leave blank to use the site-wide Final CTA text"
                className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-700 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all leading-relaxed"
              />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}