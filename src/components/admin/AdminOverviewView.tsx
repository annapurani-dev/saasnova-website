"use client";

import {
  FileText,
  CalendarCheck,
  Users,
  Headphones,
  Handshake,
  Clock,
} from "lucide-react";
import type {
  WebsitePageContent,
  CalendlyBookingItem,
  LeadInquiryItem,
  SupportTicketItem,
  PartnerRegistrationItem,
  AdminTab,
} from "@/types/admin";
import AdminWebsiteInsights from "@/components/admin/insights/AdminWebsiteInsights";

interface AdminOverviewViewProps {
  operatorName: string;
  pagesContent: WebsitePageContent[];
  calendlyBookings: CalendlyBookingItem[];
  leads: LeadInquiryItem[];
  tickets: SupportTicketItem[];
  partners: PartnerRegistrationItem[];
  dirtyPageCount: number;
  onNavigateTab: (tab: AdminTab) => void;
}

export default function AdminOverviewView({
  operatorName,
  pagesContent,
  calendlyBookings,
  leads,
  tickets,
  partners,
  dirtyPageCount,
  onNavigateTab,
}: AdminOverviewViewProps) {
  const scheduledCalls = calendlyBookings.filter((b) => b.status === "scheduled").length;
  const newLeads = leads.filter((l) => l.status === "new").length;
  const openTickets = tickets.filter((t) => t.status !== "resolved").length;
  const pendingPartners = partners.filter((p) => p.status === "pending").length;

  const kpis: {
    label: string;
    value: number;
    subtext: string;
    icon: typeof FileText;
    accentClass: string;
    tab: AdminTab;
  }[] = [
    {
      label: "Site Pages",
      value: pagesContent.length,
      subtext: dirtyPageCount > 0 ? `${dirtyPageCount} unsaved edit(s)` : "All live & synced",
      icon: FileText,
      accentClass: "text-[#008BF8] bg-[#008BF8]/10",
      tab: "content",
    },
    {
      label: "Calendly Calls",
      value: calendlyBookings.length,
      subtext: `${scheduledCalls} scheduled`,
      icon: CalendarCheck,
      accentClass: "text-emerald-600 bg-emerald-50",
      tab: "calendly",
    },
    {
      label: "Service Enquiries",
      value: leads.length,
      subtext: `${newLeads} unreviewed`,
      icon: Users,
      accentClass: "text-[#FA0F9C] bg-[#FA0F9C]/10",
      tab: "leads",
    },
    {
      label: "Support Tickets",
      value: openTickets,
      subtext: `${tickets.length} total tickets`,
      icon: Headphones,
      accentClass: "text-amber-600 bg-amber-50",
      tab: "support",
    },
    {
      label: "Partnerships",
      value: partners.length,
      subtext: `${pendingPartners} pending review`,
      icon: Handshake,
      accentClass: "text-cyan-600 bg-cyan-50",
      tab: "partners",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#0F1923] tracking-tight">
          Welcome back, {operatorName.split(" ")[0]}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Summary of your website content, inbound inquiries, and team activity.
        </p>
      </div>

      {/* 5 Clean KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigateTab(kpi.tab)}
              className="group text-left p-4 rounded-xl bg-white border border-slate-200/85 hover:border-[#008BF8]/50 transition-all cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${kpi.accentClass}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#0F1923] tracking-tight">{kpi.value}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 group-hover:text-[#008BF8] transition-colors">
                  {kpi.subtext}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <AdminWebsiteInsights onNavigateTab={onNavigateTab} />

      {/* Recent Inbound Enquiries */}
      <div className="rounded-xl bg-white border border-slate-200/85 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#008BF8]" />
            <h2 className="text-sm font-bold text-[#0F1923]">Recent Service Enquiries</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("leads")}
            className="text-xs font-semibold text-[#008BF8] hover:underline cursor-pointer"
          >
            View all →
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {leads.slice(0, 5).map((lead) => (
            <div
              key={lead.id}
              className="px-5 py-3.5 hover:bg-[#F5F7FB]/70 transition-colors flex items-start justify-between gap-4"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[#0F1923]">
                    {lead.firstName} {lead.lastName}
                  </span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs font-medium text-slate-600">{lead.company}</span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#008BF8]/8 text-[#008BF8]">
                    {lead.targetCloud}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-1">{lead.message}</p>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Clock className="w-3 h-3" />
                  <span>{lead.submittedAt}</span>
                  <span>·</span>
                  <span>{lead.serviceInterest}</span>
                </div>
              </div>

              <span
                className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-md capitalize shrink-0 ${
                  lead.status === "new"
                    ? "bg-[#FA0F9C]/10 text-[#FA0F9C]"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {lead.status.replace("_", " ")}
              </span>
            </div>
          ))}
          {leads.length === 0 && (
            <div className="px-5 py-10 text-center text-xs text-slate-400">
              No service enquiries received yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
