"use client";

import React from "react";
import Image from "next/image";
import {
  BookOpen,
  Tv,
  BarChart3,
  Calendar,
  Newspaper,
  Mail,
} from "lucide-react";
import { ResourceView } from "./resourcesData";
import { JEN_GTM_SHOW_LOGO, type ResourceChannelCopy, type ResourceChannelKey } from "./channelCopy";

interface ResourceStudioSwitcherProps {
  activeView: ResourceView;
  onViewChange: (view: ResourceView) => void;
  variant?: "horizontal" | "sidebar";
  copy?: Record<ResourceChannelKey, ResourceChannelCopy>;
}

interface SwitcherItem {
  id: ResourceView;
  label: string;
  subtitle: string;
  icon: React.ElementType;
  logo?: string;
}

const SWITCHER_ITEMS: SwitcherItem[] = [
  {
    id: "blog",
    label: "Blog",
    subtitle: "Articles & Guides",
    icon: BookOpen,
  },
  {
    id: "show",
    label: "The Jen GTM Show",
    subtitle: "Video & Podcasts",
    icon: Tv,
    logo: JEN_GTM_SHOW_LOGO,
  },
  {
    id: "case-studies",
    label: "Case Studies",
    subtitle: "Proven Results",
    icon: BarChart3,
  },
  {
    id: "events",
    label: "Events",
    subtitle: "Live & Upcoming",
    icon: Calendar,
  },
  {
    id: "news",
    label: "News & Press",
    subtitle: "Media & Updates",
    icon: Newspaper,
  },
];

export default function ResourceStudioSwitcher({
  activeView,
  onViewChange,
  variant = "horizontal",
  copy,
}: ResourceStudioSwitcherProps) {
  const items: SwitcherItem[] = SWITCHER_ITEMS.map((item) => {
    const c = copy?.[item.id as ResourceChannelKey];
    return c ? { ...item, label: c.label, subtitle: c.subtitle } : item;
  });
  // ── 1. COMPACT ALL-AT-ONCE GRID (For Mobile / Tablet) ──
  // All 6 channels visible simultaneously with subtitles and NO counts
  if (variant === "horizontal") {
    return (
      <div className="w-full">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-100/90 backdrop-blur-md border border-slate-200/90 shadow-inner">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                type="button"
                data-studio-channel={item.id}
                onClick={() => onViewChange(item.id)}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-left transition-all duration-150 cursor-pointer select-none ${
                  isActive
                    ? "bg-white text-slate-900 shadow-xs border border-slate-200 -translate-y-0.5"
                    : "text-slate-600 hover:text-slate-950 hover:bg-white/50 border border-transparent"
                }`}
              >
                {item.logo ? (
                  <Image
                    src={item.logo}
                    alt=""
                    width={647}
                    height={656}
                    className="w-6 h-6 shrink-0 object-contain"
                  />
                ) : (
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-[#008BF8]" : "text-slate-400"
                    }`}
                  />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate leading-tight">{item.label}</div>
                  <div className="text-[10px] text-slate-400 font-normal truncate mt-0.5">{item.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ── 2. STUDIO COMMAND SIDEBAR (Sticky Left Console for Desktop) ──
  return (
    <div className="w-full select-none">
      {/* Console Frame */}
      <div className="bg-slate-50/90 backdrop-blur-md rounded-2xl p-2.5 border border-slate-200/90 shadow-[0_10px_30px_-5px_rgba(15,23,42,0.05),inset_0_1px_0_#fff]">
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-3 pt-1.5 pb-2.5 mb-1.5 border-b border-slate-200/80">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FA0F9C] animate-pulse" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-700">
              Brand Channels
            </span>
          </div>
          <span className="text-[10px] font-mono font-semibold text-slate-400">
            Select Stream
          </span>
        </div>

        {/* Clean Vertical Channels with Subtitles (No Number Counts) */}
        <nav className="space-y-1.5" aria-label="Resource channels">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                type="button"
                data-studio-channel={item.id}
                onClick={() => onViewChange(item.id)}
                className={`relative w-full text-left flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-150 cursor-pointer select-none group ${
                  isActive
                    ? "bg-white shadow-[0_2px_10px_rgba(0,139,248,0.1)] border border-sky-200 text-slate-900"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent"
                }`}
              >
                {/* Active Left Indicator Bar */}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#008BF8]"
                  />
                )}

                <div className="flex items-center gap-3 min-w-0 pl-1">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isActive
                        ? "bg-sky-50 text-[#008BF8] border border-sky-200/80"
                        : "bg-slate-100 text-slate-400 group-hover:bg-slate-200/70 group-hover:text-slate-600"
                    }`}
                  >
                    {item.logo ? (
                      <Image
                        src={item.logo}
                        alt=""
                        width={647}
                        height={656}
                        className="w-7 h-7 object-contain"
                      />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div
                      className={`text-[13.5px] truncate leading-tight ${
                        isActive ? "font-bold text-slate-900" : "font-medium text-slate-700 group-hover:text-slate-900"
                      }`}
                    >
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-400 font-normal truncate mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
