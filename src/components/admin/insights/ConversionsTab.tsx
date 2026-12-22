"use client";

import { ChevronRight, Cloud, FileText, MousePointerClick, Target } from "lucide-react";
import type { AdminTab } from "@/types/admin";
import type { AnalyticsResponse, ConversionsReport } from "@/types/insights";
import { BreakdownCard, ErrorState, PanelSkeleton, StatTile, TrendChart, compact, percentChange } from "./shared";

const ACTIVITY_TABS: Record<string, AdminTab> = {
  leads: "leads",
  bookings: "calendly",
  "chat-leads": "chat-leads",
  partners: "partners",
  chats: "chat-logs",
  subscribers: "subscribers",
  support: "support",
  careers: "careers",
};

function rate(part: number, whole: number): string {
  if (!whole) return "—";
  const value = (part / whole) * 100;
  return `${value < 10 ? value.toFixed(1) : Math.round(value)}%`;
}

export default function ConversionsTab({
  data,
  error,
  loading,
  reload,
  analytics,
  onNavigateTab,
}: {
  data: { ok: boolean; report: ConversionsReport | null; error?: string } | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
  analytics: AnalyticsResponse | null;
  onNavigateTab?: (tab: AdminTab) => void;
}) {
  if (!data?.report) {
    return loading ? <PanelSkeleton tiles={4} /> : <ErrorState message={error ?? "Unable to load."} onRetry={reload} />;
  }

  const report = data.report;
  const traffic = analytics?.report ?? null;
  const visitors = traffic?.totals.activeUsers ?? null;
  const event = (name: string) => traffic?.keyEvents.find((e) => e.name === name)?.count ?? 0;
  const intentActions = traffic ? event("book_call_click") + event("form_submit") + event("chatbot_open") : null;

  const funnel = [
    { label: "Website visitors", value: visitors, hint: traffic ? "Google Analytics" : "Connect Google Analytics" },
    { label: "Showed intent", value: intentActions, hint: "Book-a-call clicks, form submits, chatbot opens" },
    { label: "Became enquiries", value: report.totalEnquiries, hint: "Forms, bookings, chatbot leads, partners" },
    { label: "Booked calls", value: report.bookedCalls, hint: "Calendly bookings (not cancelled)" },
  ];

  return (
    <div className={`space-y-5 transition-opacity ${loading ? "opacity-60" : ""}`}>
      <div className="rounded-lg border border-slate-100 bg-gradient-to-r from-[#008BF8]/[0.04] to-[#FA0F9C]/[0.04] p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h3 className="text-xs font-bold text-[#0F1923]">Visitor to lead funnel</h3>
          <span className="text-[11px] text-slate-500">
            Visitor → enquiry conversion:{" "}
            <span className="font-bold text-[#0F1923]">{visitors !== null ? rate(report.totalEnquiries, visitors) : "—"}</span>
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {funnel.map((step, i) => {
            const prev = i > 0 ? funnel[i - 1].value : null;
            return (
              <div key={step.label} className="relative rounded-lg bg-white border border-slate-100 px-3.5 py-3">
                {i > 0 && (
                  <span className="hidden lg:flex absolute -left-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white border border-slate-200 items-center justify-center">
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                  </span>
                )}
                <div className="text-[11px] font-medium text-slate-500">{step.label}</div>
                <div className="text-xl font-bold text-[#0F1923] tracking-tight mt-1">
                  {step.value === null ? "—" : compact.format(step.value)}
                </div>
                <div className="text-[10.5px] text-slate-400 mt-0.5 leading-snug">
                  {i > 0 && step.value !== null && prev ? (
                    <span className="font-semibold text-[#008BF8]">{rate(step.value, prev)} of previous step · </span>
                  ) : null}
                  {step.hint}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {report.activity.map((metric) => (
          <StatTile
            key={metric.key}
            label={metric.label}
            value={compact.format(metric.current)}
            change={percentChange(metric.current, metric.previous)}
            rangeDays={report.rangeDays}
            onClick={onNavigateTab && ACTIVITY_TABS[metric.key] ? () => onNavigateTab(ACTIVITY_TABS[metric.key]) : undefined}
          />
        ))}
      </div>

      <TrendChart
        data={report.daily}
        series={[
          { key: "enquiries", label: "Enquiries", color: "#008BF8", area: true },
          { key: "bookings", label: "Booked calls", color: "#FA0F9C", dashed: true },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BreakdownCard
          title="Pages that generate leads"
          icon={FileText}
          rows={report.sourcePages}
          unit="leads"
          emptyText="No bookings, chatbot leads or sign-ups with a source page yet."
        />
        <BreakdownCard
          title="Where people click “Book a call”"
          icon={MousePointerClick}
          rows={traffic?.bookCallPages ?? []}
          unit="clicks"
          emptyText={traffic ? "No book-a-call clicks tracked yet." : "Available once Google Analytics is connected."}
        />
        <BreakdownCard title="Services requested" icon={Target} rows={report.serviceInterest} unit="enquiries" />
        <BreakdownCard title="Target cloud marketplaces" icon={Cloud} rows={report.targetClouds} unit="enquiries" />
      </div>
    </div>
  );
}
