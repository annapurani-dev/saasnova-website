"use client";

import { useState } from "react";
import { BarChart3, ExternalLink, Gauge, RefreshCw, Search, Target, TrendingUp } from "lucide-react";
import type { AdminTab } from "@/types/admin";
import {
  INSIGHT_RANGES,
  type AnalyticsResponse,
  type ConversionsReport,
  type InsightRangeDays,
  type SearchResponse,
  type SiteHealthResponse,
} from "@/types/insights";
import ConversionsTab from "./ConversionsTab";
import HealthTab from "./HealthTab";
import SearchTab from "./SearchTab";
import TrafficTab from "./TrafficTab";
import { useAdminJson } from "./shared";

type InsightTab = "traffic" | "conversions" | "search" | "health";

const TABS: { id: InsightTab; label: string; icon: typeof BarChart3 }[] = [
  { id: "traffic", label: "Traffic", icon: TrendingUp },
  { id: "conversions", label: "Leads & conversions", icon: Target },
  { id: "search", label: "Google Search", icon: Search },
  { id: "health", label: "Site health", icon: Gauge },
];

export default function AdminWebsiteInsights({ onNavigateTab }: { onNavigateTab?: (tab: AdminTab) => void }) {
  const [tab, setTab] = useState<InsightTab>("traffic");
  const [range, setRange] = useState<InsightRangeDays>(28);

  const analytics = useAdminJson<AnalyticsResponse>(
    tab === "traffic" || tab === "conversions" ? `/api/admin/analytics?range=${range}` : null
  );
  const conversions = useAdminJson<{ ok: boolean; report: ConversionsReport | null; error?: string }>(
    tab === "conversions" ? `/api/admin/insights/conversions?range=${range}` : null
  );
  const search = useAdminJson<SearchResponse>(tab === "search" ? `/api/admin/insights/search?range=${range}` : null);
  const health = useAdminJson<SiteHealthResponse>(tab === "health" ? "/api/admin/insights/health" : null);

  const active = { traffic: analytics, conversions, search, health }[tab];
  const activeNow = analytics.data?.report?.activeNow;
  const propertyId = analytics.data?.status.propertyId;

  const refresh = () => {
    active.reload();
    if (tab === "conversions") analytics.reload();
  };

  const externalLink =
    tab === "traffic" && analytics.data?.status.reportingConfigured
      ? {
          label: "Open GA",
          href: propertyId
            ? `https://analytics.google.com/analytics/web/#/p${propertyId}/reports/intelligenthome`
            : "https://analytics.google.com/analytics/web/",
        }
      : tab === "search" && search.data?.configured
        ? {
            label: "Open Search Console",
            href: `https://search.google.com/search-console/performance/search-analytics?resource_id=${encodeURIComponent(
              search.data.siteUrl ?? ""
            )}`,
          }
        : null;

  return (
    <div className="rounded-xl bg-white border border-slate-200/85 overflow-hidden">
      <div className="px-5 pt-3.5 border-b border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#008BF8]" />
            <h2 className="text-sm font-bold text-[#0F1923]">Website Insights</h2>
            {typeof activeNow === "number" && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {activeNow} on the site now
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {tab !== "health" && (
              <div className="flex items-center p-0.5 rounded-lg bg-slate-100">
                {INSIGHT_RANGES.map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setRange(days)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      range === days ? "bg-white text-[#0F1923] shadow-xs" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={refresh}
              disabled={active.loading}
              aria-label="Refresh"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${active.loading ? "animate-spin" : ""}`} />
            </button>
            {externalLink && (
              <a
                href={externalLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#008BF8] hover:underline"
              >
                {externalLink.label} <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        <div className="flex gap-1 mt-3 -mb-px overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                tab === id
                  ? "border-[#008BF8] text-[#0F1923]"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5">
        {tab === "traffic" && <TrafficTab {...analytics} />}
        {tab === "conversions" && (
          <ConversionsTab {...conversions} analytics={analytics.data} onNavigateTab={onNavigateTab} />
        )}
        {tab === "search" && <SearchTab {...search} />}
        {tab === "health" && <HealthTab {...health} />}
      </div>
    </div>
  );
}
