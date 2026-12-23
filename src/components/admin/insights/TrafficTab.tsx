"use client";

import {
  Activity,
  AppWindow,
  DoorOpen,
  FileText,
  Globe2,
  Link2,
  MapPin,
  Monitor,
  MousePointerClick,
  Share2,
  UserRoundCheck,
} from "lucide-react";
import { KEY_EVENTS, type KeyEventName } from "@/lib/analyticsEvents";
import type { AnalyticsResponse, TrafficReport } from "@/types/insights";
import {
  BreakdownCard,
  DeltaLabel,
  ErrorState,
  PanelSkeleton,
  SetupCard,
  StatTile,
  TrendChart,
  compact,
  formatDuration,
  percentChange,
} from "./shared";

export function GaSetupCard({ data }: { data: AnalyticsResponse }) {
  const { status } = data;
  return (
    <SetupCard
      icon={Activity}
      title="Connect Google Analytics"
      description="Once connected, visitors, top pages, traffic sources, countries and key actions appear here automatically."
      steps={[
        {
          done: status.trackingConfigured,
          title: "Tracking installed on the website",
          detail: status.trackingConfigured
            ? `Measurement ID ${status.measurementId} is live on all public pages, including button and form tracking.`
            : "Add the GA4 Measurement ID (G-…) as NEXT_PUBLIC_GA_MEASUREMENT_ID.",
        },
        {
          done: status.reportingConfigured,
          title: "Dashboard connected to Google Analytics",
          detail: "Add GA4_PROPERTY_ID, then connect a service account with Viewer access: GOOGLE_APPLICATION_CREDENTIALS (config file on the AWS server) or GA_SERVICE_ACCOUNT_KEY.",
        },
      ]}
    />
  );
}

export default function TrafficTab({
  data,
  error,
  loading,
  reload,
}: {
  data: AnalyticsResponse | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
}) {
  if (!data) return loading ? <PanelSkeleton /> : <ErrorState message={error ?? "Unable to load."} onRetry={reload} />;
  if (!data.status.reportingConfigured) return <GaSetupCard data={data} />;
  if (!data.report) return <ErrorState message={error ?? "Unable to load website traffic."} onRetry={reload} />;

  const report = data.report;
  return (
    <div className={`space-y-5 transition-opacity ${loading ? "opacity-60" : ""}`}>
      <KpiRow report={report} />
      <TrendChart
        data={report.daily}
        series={[
          { key: "users", label: "Visitors", color: "#008BF8", area: true },
          { key: "pageViews", label: "Page views", color: "#FA0F9C", dashed: true },
        ]}
        emptyText="No visits recorded yet."
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <KeyActionsCard report={report} />
        <NewVsReturningCard report={report} />
        <BreakdownCard title="Top pages" icon={FileText} rows={report.topPages} unit="views" showSublabel />
        <BreakdownCard title="Landing pages (first page seen)" icon={DoorOpen} rows={report.landingPages} unit="sessions" />
        <BreakdownCard title="Traffic sources" icon={Share2} rows={report.channels} unit="sessions" />
        <BreakdownCard title="Referring websites" icon={Link2} rows={report.referrers} unit="sessions" showSublabel />
        <BreakdownCard title="Countries" icon={Globe2} rows={report.countries} unit="visitors" />
        <BreakdownCard title="Cities" icon={MapPin} rows={report.cities} unit="visitors" />
        <BreakdownCard title="Devices" icon={Monitor} rows={report.devices} unit="visitors" capitalize />
        <BreakdownCard title="Browsers" icon={AppWindow} rows={report.browsers} unit="visitors" />
      </div>
      <p className="text-[10.5px] text-slate-400">
        Updated {new Date(report.generatedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} · refreshes
        every 10 minutes
      </p>
    </div>
  );
}

function KpiRow({ report }: { report: TrafficReport }) {
  const { totals: t, previousTotals: p, rangeDays } = report;
  const items = [
    { label: "Visitors", value: compact.format(t.activeUsers), change: percentChange(t.activeUsers, p.activeUsers) },
    { label: "New visitors", value: compact.format(t.newUsers), change: percentChange(t.newUsers, p.newUsers) },
    { label: "Sessions", value: compact.format(t.sessions), change: percentChange(t.sessions, p.sessions) },
    { label: "Page views", value: compact.format(t.pageViews), change: percentChange(t.pageViews, p.pageViews) },
    {
      label: "Avg. session",
      value: formatDuration(t.avgSessionSeconds),
      change: percentChange(t.avgSessionSeconds, p.avgSessionSeconds),
    },
    {
      label: "Engagement rate",
      value: `${Math.round(t.engagementRate * 100)}%`,
      change: percentChange(t.engagementRate, p.engagementRate),
    },
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
      {items.map((item) => (
        <StatTile key={item.label} {...item} rangeDays={rangeDays} />
      ))}
    </div>
  );
}

function KeyActionsCard({ report }: { report: TrafficReport }) {
  const rows = report.keyEvents.filter((e) => e.count > 0 || e.previous > 0);
  return (
    <div className="rounded-lg border border-slate-100 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <MousePointerClick className="w-3.5 h-3.5 text-slate-400" />
          <h3 className="text-xs font-bold text-[#0F1923]">Key actions</h3>
        </div>
        <span className="text-[10.5px] text-slate-400">count</span>
      </div>
      {rows.length === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">
          No tracked clicks yet. Book-a-call clicks, form submissions, chatbot opens and video plays will appear here.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {rows.map((event) => (
            <li key={event.name} className="flex items-center justify-between gap-3 py-2 px-1">
              <span className="text-xs font-medium text-slate-700">{KEY_EVENTS[event.name as KeyEventName] ?? event.name}</span>
              <span className="flex items-center gap-3">
                <span className="text-[10.5px] w-14 text-right">
                  <DeltaLabel change={percentChange(event.count, event.previous)} />
                </span>
                <span className="text-xs font-semibold text-[#0F1923] w-10 text-right">{compact.format(event.count)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NewVsReturningCard({ report }: { report: TrafficReport }) {
  const total = report.newVsReturning.reduce((sum, row) => sum + row.value, 0);
  const newUsers = report.newVsReturning.find((row) => row.label === "new")?.value ?? 0;
  const returning = report.newVsReturning.find((row) => row.label === "returning")?.value ?? 0;
  const newPct = total ? Math.round((newUsers / total) * 100) : 0;
  return (
    <div className="rounded-lg border border-slate-100 p-4">
      <div className="flex items-center gap-2 mb-3">
        <UserRoundCheck className="w-3.5 h-3.5 text-slate-400" />
        <h3 className="text-xs font-bold text-[#0F1923]">New vs returning visitors</h3>
      </div>
      {total === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">No data for this period.</p>
      ) : (
        <div className="space-y-3">
          <div className="h-2.5 rounded-full bg-[#FA0F9C]/70 overflow-hidden">
            <div className="h-full bg-[#008BF8]" style={{ width: `${newPct}%` }} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span className="w-2 h-2 rounded-full bg-[#008BF8]" /> New
              </div>
              <div className="text-lg font-bold text-[#0F1923]">
                {compact.format(newUsers)} <span className="text-xs font-medium text-slate-400">{newPct}%</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span className="w-2 h-2 rounded-full bg-[#FA0F9C]/70" /> Returning
              </div>
              <div className="text-lg font-bold text-[#0F1923]">
                {compact.format(returning)} <span className="text-xs font-medium text-slate-400">{100 - newPct}%</span>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Returning visitors are a strong buying signal: they came back to evaluate SaaSNova again.
          </p>
        </div>
      )}
    </div>
  );
}
