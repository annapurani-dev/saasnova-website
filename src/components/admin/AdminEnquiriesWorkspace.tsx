"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CalendarCheck,
  Clock,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Handshake,
  Headphones,
  Mail,
  RefreshCw,
  Save,
  Search,
  Send,
  Trash2,
  Users,
  Video,
  X,
} from "lucide-react";
import type {
  CalendlyBookingItem,
  CalendlyStatus,
  LeadInquiryItem,
  LeadStatus,
  NewsletterSubscriberItem,
  PartnerRegistrationItem,
  SupportTicketItem,
  TicketPriority,
  TicketStatus,
} from "@/types/admin";

export type EnquiriesSubTab =
  | "calendly"
  | "leads"
  | "support"
  | "partners"
  | "subscribers";

type PartnerStatus = PartnerRegistrationItem["status"];
type SubscriberStatus = NewsletterSubscriberItem["status"];

interface AdminEnquiriesWorkspaceProps {
  activeSubTab: EnquiriesSubTab;
  onSelectSubTab: (subTab: EnquiriesSubTab) => void;
  calendlyBookings: CalendlyBookingItem[];
  leads: LeadInquiryItem[];
  tickets: SupportTicketItem[];
  partners: PartnerRegistrationItem[];
  subscribers: NewsletterSubscriberItem[];
  focusRecord?: { subTab: EnquiriesSubTab; id: string } | null;
  onClearFocusRecord?: () => void;
  seenNotificationSet?: Set<string>;
  onMarkRecordViewed?: (notifId: string) => void;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  onUpdateCalendly: (
    id: string,
    updates: { status?: CalendlyStatus; notes?: string }
  ) => Promise<void> | void;
  onDeleteCalendly: (id: string) => Promise<void> | void;
  onUpdateLead: (
    id: string,
    updates: { status?: LeadStatus; notes?: string }
  ) => Promise<void> | void;
  onDeleteLead: (id: string) => Promise<void> | void;
  onUpdateTicket: (
    id: string,
    updates: {
      status?: TicketStatus;
      priority?: TicketPriority;
      assignedTo?: string | null;
    }
  ) => Promise<void> | void;
  onDeleteTicket: (id: string) => Promise<void> | void;
  onUpdatePartnerStatus: (
    id: string,
    status: PartnerStatus
  ) => Promise<void> | void;
  onDeletePartner: (id: string) => Promise<void> | void;
  onUpdateSubscriberStatus: (
    id: string,
    status: SubscriberStatus
  ) => Promise<void> | void;
  onDeleteSubscriber: (id: string) => Promise<void> | void;
  onExportCSV: (data: object[], filename: string) => void;
  onShowToast: (msg: string) => void;
}

const FILTER_OPTIONS: Record<EnquiriesSubTab, readonly string[]> = {
  calendly: ["all", "scheduled", "completed", "rescheduled", "cancelled"],
  leads: ["all", "new", "contacted", "discovery_booked", "qualified", "closed"],
  support: ["all", "open", "in_progress", "pending_client", "resolved"],
  partners: ["all", "pending", "approved", "archived"],
  subscribers: ["all", "active", "unsubscribed", "bounced"],
};

const LEAD_SERVICE_CATEGORIES = [
  "PDMaaS (Partner Development)",
  "PMMaaS (Partner Marketing)",
  "PALaaS (Alliance Leadership)",
  "Ignite (1-Month Sprint)",
  "SuperNova (4-Month Sprint)",
  "NovaX (6-Month Sprint)",
  "Not Sure / Need Guidance",
];

const SUPPORT_FORM_CATEGORIES = [
  "Partner Development (PDM) & Co-Sell",
  "Partner Marketing (PMM) & Content",
  "Alliance Leadership (PAL) & Strategy",
  "Billing & Account Management",
  "General Support & Inquiries",
];

const PARTNER_ECOSYSTEM_OPTIONS = [
  "AWS",
  "Azure",
  "Google Cloud",
  "Multi-Cloud",
];

function formatStatusLabel(value: string): string {
  return value.replace(/_/g, " ");
}

const SOURCE_PAGE_LABELS: Record<string, string> = {
  "/": "Home Page",
  "/contact": "Contact Page",
  "/partners": "Partners Hub",
  "/about": "About Page",
  "/careers": "Careers Page",
  "/support": "Support Desk",
  "/resources": "Resources Hub",
  "/solutions": "Solutions Overview",
  "/solutions/storefront": "Solutions · Storefront",
  "/solutions/growth-programs": "Solutions · Growth Programs",
  "/solutions/fractional-operators": "Solutions · Fractional Operators",
  "/solutions/systems-ops": "Solutions · Systems & Ops",
};

function formatSourcePageLabel(raw: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "Website";
  if (!trimmed.startsWith("/") && !trimmed.startsWith("http")) {
    return trimmed;
  }

  let pathname = trimmed;
  if (trimmed.startsWith("http")) {
    try {
      pathname = new URL(trimmed).pathname;
    } catch {
      return trimmed;
    }
  }
  const normalized = pathname !== "/" ? pathname.replace(/\/+$/, "") : "/";
  if (SOURCE_PAGE_LABELS[normalized]) {
    return SOURCE_PAGE_LABELS[normalized];
  }

  const segments = normalized.split("/").filter(Boolean);
  if (segments.length === 0) return "Home Page";
  return segments
    .map((seg) =>
      seg
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase())
    )
    .join(" · ");
}

export default function AdminEnquiriesWorkspace({
  activeSubTab,
  onSelectSubTab,
  calendlyBookings,
  leads,
  tickets,
  partners,
  subscribers,
  focusRecord,
  onClearFocusRecord,
  seenNotificationSet,
  onMarkRecordViewed,
  isRefreshing = false,
  onRefresh,
  onUpdateCalendly,
  onDeleteCalendly,
  onUpdateLead,
  onDeleteLead,
  onUpdateTicket,
  onDeleteTicket,
  onUpdatePartnerStatus,
  onDeletePartner,
  onUpdateSubscriberStatus,
  onDeleteSubscriber,
  onExportCSV,
  onShowToast,
}: AdminEnquiriesWorkspaceProps) {
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [drawerRef, setDrawerRef] = useState<{
    kind: Exclude<EnquiriesSubTab, "subscribers">;
    id: string;
  } | null>(null);

  // Drawer editable fields
  const [draftNotes, setDraftNotes] = useState("");
  const [draftAssignedTo, setDraftAssignedTo] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setStatusFilter("all");
    setCategoryFilter("all");
    setSearchText("");
    setConfirmDeleteId(null);
    if (!focusRecord || focusRecord.subTab !== activeSubTab) {
      setDrawerRef(null);
    }
  }, [activeSubTab, focusRecord]);

  useEffect(() => {
    if (!focusRecord || focusRecord.subTab !== activeSubTab) return;
    if (focusRecord.subTab !== "subscribers") {
      setDrawerRef({ kind: focusRecord.subTab, id: focusRecord.id });
    }
    onClearFocusRecord?.();
  }, [focusRecord, activeSubTab, onClearFocusRecord]);

  useEffect(() => {
    if (!drawerRef) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerRef(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [drawerRef]);

  const activeCalendly =
    drawerRef?.kind === "calendly"
      ? calendlyBookings.find((b) => b.id === drawerRef.id) ?? null
      : null;
  const activeLead =
    drawerRef?.kind === "leads"
      ? leads.find((l) => l.id === drawerRef.id) ?? null
      : null;
  const activeTicket =
    drawerRef?.kind === "support"
      ? tickets.find((t) => t.id === drawerRef.id) ?? null
      : null;
  const activePartner =
    drawerRef?.kind === "partners"
      ? partners.find((p) => p.id === drawerRef.id) ?? null
      : null;

  useEffect(() => {
    setConfirmDeleteId(null);
    if (activeCalendly) setDraftNotes(activeCalendly.notes || "");
    else if (activeLead) setDraftNotes(activeLead.notes || "");
    else setDraftNotes("");

    if (activeTicket) setDraftAssignedTo(activeTicket.assignedTo || "");
    else setDraftAssignedTo("");
  }, [
    drawerRef?.kind,
    drawerRef?.id,
    activeCalendly?.notes,
    activeLead?.notes,
    activeTicket?.assignedTo,
    activeCalendly,
    activeLead,
    activeTicket,
  ]);

  const scheduledCount = calendlyBookings.filter(
    (b) => b.status === "scheduled" && !seenNotificationSet?.has(`cal-${b.id}`)
  ).length;
  const newLeadsCount = leads.filter(
    (l) => l.status === "new" && !seenNotificationSet?.has(`lead-${l.id}`)
  ).length;
  const openTicketsCount = tickets.filter(
    (t) => t.status === "open" && !seenNotificationSet?.has(`tick-${t.id}`)
  ).length;
  const pendingPartnersCount = partners.filter(
    (p) => p.status === "pending" && !seenNotificationSet?.has(`part-${p.id}`)
  ).length;

  const tabs: {
    id: EnquiriesSubTab;
    label: string;
    icon: typeof CalendarCheck;
    badge?: number;
  }[] = [
    { id: "calendly", label: "Calendly Calls", icon: CalendarCheck, badge: scheduledCount },
    { id: "leads", label: "Service Enquiries", icon: Users, badge: newLeadsCount },
    { id: "support", label: "Support Tickets", icon: Headphones, badge: openTicketsCount },
    { id: "partners", label: "Partnerships", icon: Handshake, badge: pendingPartnersCount },
    { id: "subscribers", label: "Subscribers", icon: Mail },
  ];

  const categoryOptionsForTab = useMemo(() => {
    if (activeSubTab === "calendly") {
      return Array.from(
        new Set(calendlyBookings.map((b) => b.sourcePage).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b));
    }
    if (activeSubTab === "leads") {
      return Array.from(
        new Set([
          ...LEAD_SERVICE_CATEGORIES,
          ...leads.map((l) => l.serviceInterest).filter(Boolean),
        ])
      );
    }
    if (activeSubTab === "support") {
      return Array.from(
        new Set([
          ...SUPPORT_FORM_CATEGORIES,
          ...tickets.map((t) => t.category).filter(Boolean),
        ])
      );
    }
    if (activeSubTab === "partners") {
      return Array.from(
        new Set([
          ...PARTNER_ECOSYSTEM_OPTIONS,
          ...partners.map((p) => p.cloudEcosystem).filter(Boolean),
        ])
      );
    }
    return Array.from(
      new Set([
        "Footer",
        "Resources Newsletter",
        "Resources Blog Banner",
        "Resources Blog Article",
        ...subscribers.map((s) => s.sourcePage).filter(Boolean),
      ])
    );
  }, [activeSubTab, calendlyBookings, leads, tickets, partners, subscribers]);

  const categorySelectLabel =
    activeSubTab === "calendly"
      ? "All Source Pages"
      : activeSubTab === "leads"
      ? "All Service Interests"
      : activeSubTab === "support"
      ? "All Support Categories"
      : activeSubTab === "partners"
      ? "All Ecosystems"
      : "All Capture Sources";

  const q = searchText.trim().toLowerCase();

  const filteredCalendly = useMemo(() => {
    return calendlyBookings.filter((b) => {
      const matchesStatus = statusFilter === "all" || b.status === statusFilter;
      const matchesCat =
        categoryFilter === "all" || b.sourcePage === categoryFilter;
      const matchesQuery =
        !q ||
        b.inviteeName.toLowerCase().includes(q) ||
        b.company.toLowerCase().includes(q) ||
        b.inviteeEmail.toLowerCase().includes(q) ||
        b.sessionType.toLowerCase().includes(q) ||
        b.sourcePage.toLowerCase().includes(q) ||
        formatSourcePageLabel(b.sourcePage).toLowerCase().includes(q) ||
        b.triggerCta.toLowerCase().includes(q) ||
        b.bookingRef.toLowerCase().includes(q);
      return matchesStatus && matchesCat && matchesQuery;
    });
  }, [calendlyBookings, statusFilter, categoryFilter, q]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const matchesStatus = statusFilter === "all" || l.status === statusFilter;
      const matchesCat =
        categoryFilter === "all" || l.serviceInterest === categoryFilter;
      const matchesQuery =
        !q ||
        `${l.firstName} ${l.lastName}`.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.refCode.toLowerCase().includes(q) ||
        l.targetCloud.toLowerCase().includes(q) ||
        l.marketplaceStatus.toLowerCase().includes(q) ||
        l.serviceInterest.toLowerCase().includes(q) ||
        l.message.toLowerCase().includes(q);
      return matchesStatus && matchesCat && matchesQuery;
    });
  }, [leads, statusFilter, categoryFilter, q]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchesStatus = statusFilter === "all" || t.status === statusFilter;
      const matchesCat =
        categoryFilter === "all" || t.category === categoryFilter;
      const matchesQuery =
        !q ||
        t.ticketNumber.toLowerCase().includes(q) ||
        `${t.firstName} ${t.lastName}`.toLowerCase().includes(q) ||
        t.company.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.message.toLowerCase().includes(q);
      return matchesStatus && matchesCat && matchesQuery;
    });
  }, [tickets, statusFilter, categoryFilter, q]);

  const filteredPartners = useMemo(() => {
    return partners.filter((p) => {
      const matchesStatus = statusFilter === "all" || p.status === statusFilter;
      const matchesCat =
        categoryFilter === "all" ||
        p.cloudEcosystem === categoryFilter ||
        p.cloudEcosystem.toLowerCase().includes(categoryFilter.toLowerCase());
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.company.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.cloudEcosystem.toLowerCase().includes(q) ||
        p.orgType.toLowerCase().includes(q) ||
        p.focusArea.toLowerCase().includes(q) ||
        (p.officeLocation || "").toLowerCase().includes(q);
      return matchesStatus && matchesCat && matchesQuery;
    });
  }, [partners, statusFilter, categoryFilter, q]);

  const filteredSubscribers = useMemo(() => {
    return subscribers.filter((s) => {
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      const matchesCat =
        categoryFilter === "all" || s.sourcePage === categoryFilter;
      const matchesQuery =
        !q ||
        s.email.toLowerCase().includes(q) ||
        s.sourcePage.toLowerCase().includes(q) ||
        formatSourcePageLabel(s.sourcePage).toLowerCase().includes(q);
      return matchesStatus && matchesCat && matchesQuery;
    });
  }, [subscribers, statusFilter, categoryFilter, q]);

  const handleExportCurrent = () => {
    if (activeSubTab === "calendly") {
      onExportCSV(calendlyBookings, "saasnova_calendly_calls");
    } else if (activeSubTab === "leads") {
      onExportCSV(leads, "saasnova_service_enquiries");
    } else if (activeSubTab === "support") {
      onExportCSV(tickets, "saasnova_tickets");
    } else if (activeSubTab === "partners") {
      onExportCSV(partners, "saasnova_partnership_enquiries");
    } else {
      onExportCSV(subscribers, "nova_brief_subscribers");
    }
  };

  const countForFilter = (opt: string): number => {
    if (activeSubTab === "calendly") {
      return opt === "all"
        ? calendlyBookings.length
        : calendlyBookings.filter((b) => b.status === opt).length;
    }
    if (activeSubTab === "leads") {
      return opt === "all"
        ? leads.length
        : leads.filter((l) => l.status === opt).length;
    }
    if (activeSubTab === "support") {
      return opt === "all"
        ? tickets.length
        : tickets.filter((t) => t.status === opt).length;
    }
    if (activeSubTab === "partners") {
      return opt === "all"
        ? partners.length
        : partners.filter((p) => p.status === opt).length;
    }
    return opt === "all"
      ? subscribers.length
      : subscribers.filter((s) => s.status === opt).length;
  };

  const drawerOpen = Boolean(
    activeCalendly || activeLead || activeTicket || activePartner
  );

  return (
    <div className="space-y-5">
      {/* Header + Refresh & Export */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1923] tracking-tight">
            Enquiries &amp; Bookings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Review Calendly calls, scope enquiries, support tickets, partner requests, and newsletter signups.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg bg-white hover:bg-[#F5F7FB] border border-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-slate-500 ${
                  isRefreshing ? "animate-spin text-[#008BF8]" : ""
                }`}
              />
              <span>Refresh</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleExportCurrent}
            className="inline-flex items-center justify-center gap-2 h-9 px-3.5 rounded-lg bg-white hover:bg-[#F5F7FB] border border-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200/80">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-semibold whitespace-nowrap transition border-b-2 -mb-px cursor-pointer ${
                isActive
                  ? "border-[#008BF8] text-[#008BF8] bg-white"
                  : "border-transparent text-slate-500 hover:text-[#0F1923] hover:bg-white/60"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {typeof tab.badge === "number" && tab.badge > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FA0F9C]/12 text-[#FA0F9C] leading-none">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search, Category & Status Filter Strip (all tabs) */}
      <div className="space-y-3 p-3 rounded-xl bg-white border border-slate-200/85">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter by name, company, email, category, or source..."
              className="w-full h-9 pl-9 pr-8 rounded-lg border border-slate-200 text-xs bg-[#F5F7FB]/60 focus:bg-white focus:border-[#008BF8] focus:outline-hidden transition"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 bg-white focus:border-[#008BF8] focus:outline-hidden cursor-pointer max-w-xs"
          >
            <option value="all">{categorySelectLabel}</option>
            {categoryOptionsForTab.map((opt) => (
              <option key={opt} value={opt}>
                {activeSubTab === "calendly" || activeSubTab === "subscribers"
                  ? formatSourcePageLabel(opt)
                  : opt}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pt-1 border-t border-slate-100">
          {FILTER_OPTIONS[activeSubTab].map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-[#008BF8] text-white"
                    : "bg-[#F5F7FB] hover:bg-slate-200/60 text-slate-600"
                }`}
              >
                {formatStatusLabel(st)} ({countForFilter(st)})
              </button>
            );
          })}
        </div>
      </div>

      {/* Tables */}
      <div className="rounded-xl bg-white border border-slate-200/85 overflow-hidden">
        <div className="overflow-x-auto">
          {activeSubTab === "calendly" && (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
                <tr>
                  <th className="py-3 px-4">Invitee</th>
                  <th className="py-3 px-4">Session &amp; Slot</th>
                  <th className="py-3 px-4">Source &amp; CTA</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Meeting Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCalendly.map((b) => {
                  const isUnread =
                    b.status === "scheduled" && !seenNotificationSet?.has(`cal-${b.id}`);
                  return (
                  <tr
                    key={b.id}
                    onClick={() => {
                      onMarkRecordViewed?.(`cal-${b.id}`);
                      setDrawerRef({ kind: "calendly", id: b.id });
                    }}
                    className="hover:bg-[#F5F7FB]/80 transition cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0F1923] flex items-center gap-1.5">
                        {isUnread && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#008BF8] shrink-0"
                            title="Unread"
                          />
                        )}
                        <span>{b.inviteeName}</span>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {b.company} · {b.inviteeEmail}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 font-semibold text-[#0F1923] whitespace-nowrap">
                        <Clock className="w-3.5 h-3.5 text-[#008BF8] shrink-0" />
                        <span>{b.scheduledTime}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug max-w-[260px]">
                        {b.sessionType} · {b.duration}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        title={b.sourcePage}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#008BF8]/8 text-[#008BF8]"
                      >
                        <Compass className="w-3 h-3 shrink-0" />
                        <span>{formatSourcePageLabel(b.sourcePage)}</span>
                      </span>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug max-w-[260px]">
                        {b.triggerCta}
                      </p>
                    </td>
                    <td
                      className="py-3 px-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={b.status}
                        onChange={(e) =>
                          void onUpdateCalendly(b.id, {
                            status: e.target.value as CalendlyStatus,
                          })
                        }
                        className="text-xs font-semibold rounded-lg border border-slate-200 px-2 py-1 bg-white cursor-pointer focus:border-[#008BF8] focus:outline-hidden"
                      >
                        <option value="scheduled">Scheduled</option>
                        <option value="completed">Completed</option>
                        <option value="rescheduled">Rescheduled</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td
                      className="py-3 px-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={b.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#008BF8] hover:bg-[#0077D6] text-white text-[11px] font-semibold transition"
                        >
                          <Video className="w-3 h-3" />
                          <span>Join</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(b.meetingUrl);
                            onShowToast(`Copied meeting link for ${b.company}`);
                          }}
                          className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-[#0F1923] hover:bg-[#F5F7FB] transition cursor-pointer"
                          title="Copy Meeting URL"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
                {filteredCalendly.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      <Calendar className="w-7 h-7 mx-auto mb-1.5 opacity-40" />
                      No Calendly bookings match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {activeSubTab === "leads" && (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
                <tr>
                  <th className="py-3 px-4">Contact &amp; Company</th>
                  <th className="py-3 px-4">Target Cloud</th>
                  <th className="py-3 px-4">Service Interest</th>
                  <th className="py-3 px-4">Message</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Reply</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeads.map((lead) => {
                  const isUnread =
                    lead.status === "new" && !seenNotificationSet?.has(`lead-${lead.id}`);
                  return (
                  <tr
                    key={lead.id}
                    onClick={() => {
                      onMarkRecordViewed?.(`lead-${lead.id}`);
                      setDrawerRef({ kind: "leads", id: lead.id });
                    }}
                    className="hover:bg-[#F5F7FB]/80 transition cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0F1923] flex items-center gap-1.5">
                        {isUnread && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#008BF8] shrink-0"
                            title="Unread"
                          />
                        )}
                        <span>
                          {lead.firstName} {lead.lastName}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {lead.company} · {lead.email}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#008BF8]/10 text-[#008BF8]">
                        {lead.targetCloud}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      <p>{lead.serviceInterest}</p>
                      <span className="text-[10.5px] text-slate-400 font-normal">
                        {lead.marketplaceStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="text-slate-600 line-clamp-1">{lead.message}</p>
                      <span className="text-[10.5px] text-slate-400">{lead.submittedAt}</span>
                    </td>
                    <td
                      className="py-3 px-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          void onUpdateLead(lead.id, {
                            status: e.target.value as LeadStatus,
                          })
                        }
                        className="text-xs font-semibold rounded-lg border border-slate-200 px-2 py-1 bg-white cursor-pointer focus:border-[#008BF8] focus:outline-hidden"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="discovery_booked">Discovery Booked</option>
                        <option value="qualified">Qualified</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td
                      className="py-3 px-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <a
                        href={`mailto:${lead.email}?subject=SaaSNova Strategy Session · ${lead.company}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#008BF8] hover:underline"
                      >
                        <span>Email</span>
                        <Send className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                  );
                })}
                {filteredLeads.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No service enquiries found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {activeSubTab === "support" && (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
                <tr>
                  <th className="py-3 px-4">Ticket Ref</th>
                  <th className="py-3 px-4">Client &amp; Company</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Issue Description</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTickets.map((t) => {
                  const isUnread =
                    t.status === "open" && !seenNotificationSet?.has(`tick-${t.id}`);
                  return (
                  <tr
                    key={t.id}
                    onClick={() => {
                      onMarkRecordViewed?.(`tick-${t.id}`);
                      setDrawerRef({ kind: "support", id: t.id });
                    }}
                    className="hover:bg-[#F5F7FB]/80 transition cursor-pointer"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-[#008BF8]">
                      <span className="inline-flex items-center gap-1.5">
                        {isUnread && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#008BF8] shrink-0"
                            title="Unread"
                          />
                        )}
                        <span>{t.ticketNumber}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0F1923]">
                        {t.firstName} {t.lastName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {t.company} · {t.email}
                      </p>
                      {t.assignedTo && (
                        <p className="text-[10.5px] text-[#008BF8] font-medium mt-0.5">
                          Assigned: {t.assignedTo}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{t.category}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-md capitalize ${
                          t.priority === "urgent" || t.priority === "high"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {t.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="text-slate-600 line-clamp-1">{t.message}</p>
                      <span className="text-[10.5px] text-slate-400">{t.submittedAt}</span>
                    </td>
                    <td
                      className="py-3 px-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={t.status}
                        onChange={(e) =>
                          void onUpdateTicket(t.id, {
                            status: e.target.value as TicketStatus,
                          })
                        }
                        className="text-xs font-semibold rounded-lg border border-slate-200 px-2 py-1 bg-white cursor-pointer focus:border-[#008BF8] focus:outline-hidden"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="pending_client">Pending Client</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                  );
                })}
                {filteredTickets.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No support tickets found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {activeSubTab === "partners" && (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
                <tr>
                  <th className="py-3 px-4">Partner</th>
                  <th className="py-3 px-4">Organization &amp; Role</th>
                  <th className="py-3 px-4">Ecosystem</th>
                  <th className="py-3 px-4">Focus Area</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Reply</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPartners.map((p) => {
                  const isUnread =
                    p.status === "pending" && !seenNotificationSet?.has(`part-${p.id}`);
                  return (
                  <tr
                    key={p.id}
                    onClick={() => {
                      onMarkRecordViewed?.(`part-${p.id}`);
                      setDrawerRef({ kind: "partners", id: p.id });
                    }}
                    className="hover:bg-[#F5F7FB]/80 transition cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0F1923] flex items-center gap-1.5">
                        {isUnread && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#008BF8] shrink-0"
                            title="Unread"
                          />
                        )}
                        <span>{p.name}</span>
                      </p>
                      <p className="text-[11px] text-slate-500">{p.email}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">{p.company}</p>
                      <p className="text-[11px] text-slate-500">
                        {[p.orgType, p.jobTitle || p.division]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#008BF8]/10 text-[#008BF8]">
                        {p.cloudEcosystem}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      <p className="font-medium">{p.focusArea}</p>
                      <span className="text-[10.5px] text-slate-400">
                        {p.submittedAt}
                      </span>
                    </td>
                    <td
                      className="py-3 px-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={p.status}
                        onChange={(e) =>
                          void onUpdatePartnerStatus(
                            p.id,
                            e.target.value as PartnerStatus
                          )
                        }
                        className="text-xs font-semibold rounded-lg border border-slate-200 px-2 py-1 bg-white cursor-pointer focus:border-[#008BF8] focus:outline-hidden"
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>
                    <td
                      className="py-3 px-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <a
                        href={`mailto:${p.email}?subject=SaaSNova Partnership · ${p.company}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#008BF8] hover:underline"
                      >
                        <span>Email</span>
                        <Send className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                  );
                })}
                {filteredPartners.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No partner enquiries found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {activeSubTab === "subscribers" && (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
                <tr>
                  <th className="py-3 px-4">Subscriber Email</th>
                  <th className="py-3 px-4">Capture Source</th>
                  <th className="py-3 px-4">Date Subscribed</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSubscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-[#F5F7FB]/80 transition">
                    <td className="py-3 px-4 font-semibold text-[#0F1923]">{sub.email}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {formatSourcePageLabel(sub.sourcePage)}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{sub.subscribedAt}</td>
                    <td className="py-3 px-4">
                      <select
                        value={sub.status}
                        onChange={(e) =>
                          void onUpdateSubscriberStatus(
                            sub.id,
                            e.target.value as SubscriberStatus
                          )
                        }
                        className="text-xs font-semibold rounded-lg border border-slate-200 px-2 py-1 bg-white cursor-pointer focus:border-[#008BF8] focus:outline-hidden"
                      >
                        <option value="active">Active</option>
                        <option value="unsubscribed">Unsubscribed</option>
                        <option value="bounced">Bounced</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {confirmDeleteId === sub.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              void onDeleteSubscriber(sub.id);
                            }}
                            className="px-2 py-1 rounded bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded border border-slate-200 text-slate-600 text-[11px] font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(sub.id)}
                          aria-label={`Remove ${sub.email}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredSubscribers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No subscribers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Right Slide-Over Record Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F1923]/30 backdrop-blur-[2px] flex justify-end"
          onClick={() => setDrawerRef(null)}
        >
          <div
            className="w-full max-w-md bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#008BF8]">
                  {activeCalendly && "Calendly Strategy Call"}
                  {activeLead && `Service Enquiry · ${activeLead.refCode}`}
                  {activeTicket && `Support Ticket · ${activeTicket.ticketNumber}`}
                  {activePartner && "Partnership Enquiry"}
                </p>
                <h2 className="text-base font-bold text-[#0F1923] mt-0.5">
                  {activeCalendly && activeCalendly.inviteeName}
                  {activeLead && `${activeLead.firstName} ${activeLead.lastName}`}
                  {activeTicket && `${activeTicket.firstName} ${activeTicket.lastName}`}
                  {activePartner && activePartner.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerRef(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F1923] hover:bg-[#F5F7FB] transition cursor-pointer"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              {activeCalendly && (
                <>
                  <div className="p-3.5 rounded-lg bg-[#F5F7FB] border border-slate-200/70 space-y-1">
                    <p className="font-semibold text-[#0F1923]">{activeCalendly.company}</p>
                    <p className="text-slate-600">{activeCalendly.inviteeEmail}</p>
                    <p className="text-slate-500">
                      {activeCalendly.scheduledTime} · {activeCalendly.duration}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {activeCalendly.sessionType} · Host: {activeCalendly.host}
                    </p>
                    <p className="text-[10.5px] font-mono text-slate-400">
                      Ref: {activeCalendly.bookingRef}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-semibold text-slate-500 block">
                      Status
                    </span>
                    <select
                      value={activeCalendly.status}
                      onChange={(e) =>
                        void onUpdateCalendly(activeCalendly.id, {
                          status: e.target.value as CalendlyStatus,
                        })
                      }
                      className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white font-semibold text-slate-800 focus:border-[#008BF8] focus:outline-hidden"
                    >
                      <option value="scheduled">Scheduled</option>
                      <option value="completed">Completed</option>
                      <option value="rescheduled">Rescheduled</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="font-semibold text-slate-500 block">
                      Source Page &amp; Trigger CTA
                    </span>
                    <p className="font-semibold text-[#008BF8]">
                      {formatSourcePageLabel(activeCalendly.sourcePage)}
                    </p>
                    <p className="text-slate-700">{activeCalendly.triggerCta}</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-500 block">
                      Internal Call Notes
                    </label>
                    <textarea
                      rows={3}
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      placeholder="Capture call preparation or outcome notes..."
                      className="w-full rounded-lg border border-slate-200 p-2.5 text-slate-800 focus:border-[#008BF8] focus:outline-hidden resize-y"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateCalendly(activeCalendly.id, { notes: draftNotes })
                      }
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                    >
                      <Save className="w-3 h-3" />
                      <span>Save Notes</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <a
                      href={activeCalendly.meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white font-semibold"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Open Meeting</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={`mailto:${activeCalendly.inviteeEmail}?subject=SaaSNova Strategy Session · ${activeCalendly.company}`}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </a>
                  </div>

                  <DrawerDeleteSection
                    recordId={activeCalendly.id}
                    confirmDeleteId={confirmDeleteId}
                    onArm={() => setConfirmDeleteId(activeCalendly.id)}
                    onCancel={() => setConfirmDeleteId(null)}
                    onConfirm={() => {
                      setConfirmDeleteId(null);
                      setDrawerRef(null);
                      void onDeleteCalendly(activeCalendly.id);
                    }}
                  />
                </>
              )}

              {activeLead && (
                <>
                  <div className="p-3.5 rounded-lg bg-[#F5F7FB] border border-slate-200/70 space-y-1">
                    <p className="font-semibold text-[#0F1923]">{activeLead.company}</p>
                    <p className="text-slate-600">{activeLead.email}</p>
                    <p className="text-slate-500">
                      {activeLead.targetCloud} · {activeLead.serviceInterest}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Marketplace: {activeLead.marketplaceStatus} · {activeLead.submittedAt}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-semibold text-slate-500 block">Status</span>
                    <select
                      value={activeLead.status}
                      onChange={(e) =>
                        void onUpdateLead(activeLead.id, {
                          status: e.target.value as LeadStatus,
                        })
                      }
                      className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white font-semibold text-slate-800 focus:border-[#008BF8] focus:outline-hidden"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="discovery_booked">Discovery Booked</option>
                      <option value="qualified">Qualified</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="font-semibold text-slate-500 block">
                      Message / Scope
                    </span>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50/70 p-3 rounded-lg border border-slate-100">
                      {activeLead.message}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-500 block">
                      Internal Triage Notes
                    </label>
                    <textarea
                      rows={3}
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      placeholder="Add internal review notes, follow-up date, or owner..."
                      className="w-full rounded-lg border border-slate-200 p-2.5 text-slate-800 focus:border-[#008BF8] focus:outline-hidden resize-y"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateLead(activeLead.id, { notes: draftNotes })
                      }
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                    >
                      <Save className="w-3 h-3" />
                      <span>Save Notes</span>
                    </button>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <a
                      href={`mailto:${activeLead.email}?subject=SaaSNova Strategy Session · ${activeLead.company}`}
                      className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white font-semibold"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Reply via Email</span>
                    </a>
                  </div>

                  <DrawerDeleteSection
                    recordId={activeLead.id}
                    confirmDeleteId={confirmDeleteId}
                    onArm={() => setConfirmDeleteId(activeLead.id)}
                    onCancel={() => setConfirmDeleteId(null)}
                    onConfirm={() => {
                      setConfirmDeleteId(null);
                      setDrawerRef(null);
                      void onDeleteLead(activeLead.id);
                    }}
                  />
                </>
              )}

              {activeTicket && (
                <>
                  <div className="p-3.5 rounded-lg bg-[#F5F7FB] border border-slate-200/70 space-y-1">
                    <p className="font-semibold text-[#0F1923]">{activeTicket.company}</p>
                    <p className="text-slate-600">{activeTicket.email}</p>
                    <p className="text-slate-500">
                      {activeTicket.category} · {activeTicket.submittedAt}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="font-semibold text-slate-500 block">Status</span>
                      <select
                        value={activeTicket.status}
                        onChange={(e) =>
                          void onUpdateTicket(activeTicket.id, {
                            status: e.target.value as TicketStatus,
                          })
                        }
                        className="w-full h-9 rounded-lg border border-slate-200 px-2.5 bg-white font-semibold text-slate-800 focus:border-[#008BF8] focus:outline-hidden"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="pending_client">Pending Client</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <span className="font-semibold text-slate-500 block">Priority</span>
                      <select
                        value={activeTicket.priority}
                        onChange={(e) =>
                          void onUpdateTicket(activeTicket.id, {
                            priority: e.target.value as TicketPriority,
                          })
                        }
                        className="w-full h-9 rounded-lg border border-slate-200 px-2.5 bg-white font-semibold text-slate-800 focus:border-[#008BF8] focus:outline-hidden"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-500 block">
                      Assigned Operator
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={draftAssignedTo}
                        onChange={(e) => setDraftAssignedTo(e.target.value)}
                        placeholder="Enter operator name"
                        className="flex-1 h-9 rounded-lg border border-slate-200 px-3 text-slate-800 focus:border-[#008BF8] focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void onUpdateTicket(activeTicket.id, {
                            assignedTo: draftAssignedTo.trim() || null,
                          })
                        }
                        className="h-9 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Save className="w-3 h-3" />
                        <span>Assign</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="font-semibold text-slate-500 block">
                      Issue Description
                    </span>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50/70 p-3 rounded-lg border border-slate-100">
                      {activeTicket.message}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <a
                      href={`mailto:${activeTicket.email}?subject=[${activeTicket.ticketNumber}] SaaSNova Support`}
                      className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white font-semibold"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Reply via Email</span>
                    </a>
                  </div>

                  <DrawerDeleteSection
                    recordId={activeTicket.id}
                    confirmDeleteId={confirmDeleteId}
                    onArm={() => setConfirmDeleteId(activeTicket.id)}
                    onCancel={() => setConfirmDeleteId(null)}
                    onConfirm={() => {
                      setConfirmDeleteId(null);
                      setDrawerRef(null);
                      void onDeleteTicket(activeTicket.id);
                    }}
                  />
                </>
              )}

              {activePartner && (
                <>
                  <div className="p-3.5 rounded-lg bg-[#F5F7FB] border border-slate-200/70 space-y-1">
                    <p className="font-semibold text-[#0F1923]">{activePartner.company}</p>
                    <p className="text-slate-600">{activePartner.email}</p>
                    <p className="text-slate-500">
                      {activePartner.cloudEcosystem} · {activePartner.focusArea}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-semibold text-slate-500 block">Status</span>
                    <select
                      value={activePartner.status}
                      onChange={(e) =>
                        void onUpdatePartnerStatus(
                          activePartner.id,
                          e.target.value as PartnerStatus
                        )
                      }
                      className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white font-semibold text-slate-800 focus:border-[#008BF8] focus:outline-hidden"
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <span className="font-semibold text-slate-500 block">
                        Organization Type &amp; Role
                      </span>
                      <p className="text-slate-700">
                        {activePartner.orgType}
                        {activePartner.jobTitle ? ` · ${activePartner.jobTitle}` : ""}
                        {activePartner.division ? ` (${activePartner.division})` : ""}
                      </p>
                    </div>
                    {(activePartner.officeLocation || activePartner.referralSource) && (
                      <div className="grid grid-cols-2 gap-3">
                        {activePartner.officeLocation && (
                          <div>
                            <span className="font-semibold text-slate-500 block">
                              Office Location
                            </span>
                            <p className="text-slate-700">{activePartner.officeLocation}</p>
                          </div>
                        )}
                        {activePartner.referralSource && (
                          <div>
                            <span className="font-semibold text-slate-500 block">
                              Referral Source
                            </span>
                            <p className="text-slate-700">{activePartner.referralSource}</p>
                          </div>
                        )}
                      </div>
                    )}
                    {activePartner.message && (
                      <div>
                        <span className="font-semibold text-slate-500 block">Message</span>
                        <p className="text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50/70 p-3 rounded-lg border border-slate-100 mt-1">
                          {activePartner.message}
                        </p>
                      </div>
                    )}
                    <div>
                      <span className="font-semibold text-slate-500 block">Submitted</span>
                      <p className="text-slate-700">{activePartner.submittedAt}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <a
                      href={`mailto:${activePartner.email}?subject=SaaSNova Partnership · ${activePartner.company}`}
                      className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white font-semibold"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Reply via Email</span>
                    </a>
                  </div>

                  <DrawerDeleteSection
                    recordId={activePartner.id}
                    confirmDeleteId={confirmDeleteId}
                    onArm={() => setConfirmDeleteId(activePartner.id)}
                    onCancel={() => setConfirmDeleteId(null)}
                    onConfirm={() => {
                      setConfirmDeleteId(null);
                      setDrawerRef(null);
                      void onDeletePartner(activePartner.id);
                    }}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DrawerDeleteSection({
  recordId,
  confirmDeleteId,
  onArm,
  onCancel,
  onConfirm,
}: {
  recordId: string;
  confirmDeleteId: string | null;
  onArm: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
      {confirmDeleteId === recordId ? (
        <div className="w-full p-2.5 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-rose-800">
            Permanently delete this entry?
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onConfirm}
              className="h-7 px-2.5 rounded bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold cursor-pointer"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="h-7 px-2.5 rounded border border-slate-200 bg-white text-slate-600 text-[11px] font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={onArm}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete entry</span>
        </button>
      )}
    </div>
  );
}
