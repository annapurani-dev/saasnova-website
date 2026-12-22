"use client";

import { FileText, Search } from "lucide-react";
import type { SearchResponse, SearchTotals } from "@/types/insights";
import { ErrorState, PanelSkeleton, SetupCard, StatTile, TrendChart, compact, percentChange } from "./shared";

function pagePath(url: string): string {
  try {
    return new URL(url).pathname || "/";
  } catch {
    return url;
  }
}

function MetricsTable<T extends SearchTotals>({
  title,
  icon: Icon,
  rows,
  labelOf,
}: {
  title: string;
  icon: typeof Search;
  rows: T[];
  labelOf: (row: T) => string;
}) {
  return (
    <div className="rounded-lg border border-slate-100 p-4 overflow-x-auto">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-3.5 h-3.5 text-slate-400" />
        <h3 className="text-xs font-bold text-[#0F1923]">{title}</h3>
      </div>
      {rows.length === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">No search data for this period yet.</p>
      ) : (
        <table className="w-full text-xs">
          <thead>
            <tr className="text-[10.5px] text-slate-400 text-right">
              <th className="text-left font-medium pb-2">&nbsp;</th>
              <th className="font-medium pb-2 pl-3">Clicks</th>
              <th className="font-medium pb-2 pl-3">Impressions</th>
              <th className="font-medium pb-2 pl-3">CTR</th>
              <th className="font-medium pb-2 pl-3">Position</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={labelOf(row)} className="text-right">
                <td className="text-left py-1.5 pr-2 font-medium text-slate-700 max-w-[220px] truncate">{labelOf(row)}</td>
                <td className="py-1.5 pl-3 font-semibold text-[#0F1923]">{compact.format(row.clicks)}</td>
                <td className="py-1.5 pl-3 text-slate-600">{compact.format(row.impressions)}</td>
                <td className="py-1.5 pl-3 text-slate-600">{(row.ctr * 100).toFixed(1)}%</td>
                <td className="py-1.5 pl-3 text-slate-600">{row.position.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default function SearchTab({
  data,
  error,
  loading,
  reload,
}: {
  data: SearchResponse | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
}) {
  if (!data) return loading ? <PanelSkeleton tiles={4} /> : <ErrorState message={error ?? "Unable to load."} onRetry={reload} />;

  if (!data.configured) {
    return (
      <SetupCard
        icon={Search}
        title="Connect Google Search Console"
        description="See what people type into Google to find SaaSNova, how often the site appears, clicks it gets and its average ranking."
        steps={[
          {
            done: false,
            title: "Verify saasnova.ai in Search Console",
            detail: "At search.google.com/search-console add a Domain property for saasnova.ai and verify it with a DNS record.",
          },
          {
            done: false,
            title: "Give the dashboard read access",
            detail:
              "Under Settings → Users and permissions, add the same service account email used for Google Analytics (Restricted access).",
          },
          {
            done: Boolean(data.siteUrl),
            title: "Add the property to the website settings",
            detail: data.siteUrl
              ? `GSC_SITE_URL is set to ${data.siteUrl}.`
              : "Set GSC_SITE_URL to sc-domain:saasnova.ai (or the exact URL-prefix property).",
          },
        ]}
      />
    );
  }

  if (!data.report) return <ErrorState message={error ?? "Unable to load search data."} onRetry={reload} />;

  const { totals: t, previousTotals: p, rangeDays } = data.report;
  return (
    <div className={`space-y-5 transition-opacity ${loading ? "opacity-60" : ""}`}>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatTile label="Clicks from Google" value={compact.format(t.clicks)} change={percentChange(t.clicks, p.clicks)} rangeDays={rangeDays} />
        <StatTile
          label="Times shown in Google"
          value={compact.format(t.impressions)}
          change={percentChange(t.impressions, p.impressions)}
          rangeDays={rangeDays}
        />
        <StatTile label="Click-through rate" value={`${(t.ctr * 100).toFixed(1)}%`} change={percentChange(t.ctr, p.ctr)} rangeDays={rangeDays} />
        <StatTile
          label="Average ranking"
          value={t.position ? t.position.toFixed(1) : "—"}
          change={percentChange(t.position, p.position)}
          rangeDays={rangeDays}
          invert
        />
      </div>
      <TrendChart
        data={data.report.daily}
        series={[
          { key: "impressions", label: "Impressions", color: "#008BF8", area: true },
          { key: "clicks", label: "Clicks", color: "#FA0F9C" },
        ]}
        independentScale
        emptyText="No search data for this period yet."
      />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <MetricsTable title="What people search on Google" icon={Search} rows={data.report.queries} labelOf={(r) => r.query} />
        <MetricsTable title="Pages that appear in Google" icon={FileText} rows={data.report.pages} labelOf={(r) => pagePath(r.page)} />
      </div>
      <p className="text-[10.5px] text-slate-400">
        Google Search data runs 1–2 days behind. Lower average ranking is better (1 = top result).
      </p>
    </div>
  );
}
