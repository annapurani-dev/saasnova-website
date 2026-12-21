"use client";

import { Fragment, useMemo, useState } from "react";
import {
  Bot,
  CalendarCheck,
  ChevronDown,
  Compass,
  Download,
  Headphones,
  Mail,
  MessageSquare,
  Search,
  Star,
  Users,
  X,
} from "lucide-react";
import type { ChatSessionItem, LeadInquiryItem, LeadStatus } from "@/types/admin";

interface ChatLead {
  email: string;
  name: string;
  company: string;
  firstSeen: string;
  lastSeen: string;
  sessions: ChatSessionItem[];
  totalMessages: number;
  latestPage?: string;
  bookedCall: boolean;
  ticketRefs: string[];
  latestRating?: number;
  inquiry?: LeadInquiryItem;
}

type LeadFilter = "all" | "new" | "booked" | "ticket";

const LEAD_STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "discovery_booked", label: "Discovery booked" },
  { value: "qualified", label: "Qualified" },
  { value: "closed", label: "Closed" },
];

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function firstVisitorQuestion(session: ChatSessionItem): string | undefined {
  return session.messages.find((m) => m.sender === "visitor")?.text;
}

export default function AdminChatLeadsView({
  chatSessions,
  leads,
  onUpdateLead,
  onOpenTranscript,
  onExportCSV,
}: {
  chatSessions: ChatSessionItem[];
  leads: LeadInquiryItem[];
  onUpdateLead: (id: string, updates: { status?: LeadStatus }) => Promise<void> | void;
  onOpenTranscript: (session: ChatSessionItem) => void;
  onExportCSV: (data: object[], filename: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<LeadFilter>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loadedAt] = useState(() => Date.now());

  const chatLeads = useMemo<ChatLead[]>(() => {
    const byEmail = new Map<string, ChatSessionItem[]>();
    for (const s of chatSessions) {
      const email = s.leadEmail?.trim().toLowerCase();
      if (!email) continue;
      byEmail.set(email, [...(byEmail.get(email) || []), s]);
    }

    return Array.from(byEmail.entries())
      .map(([email, sessions]) => {
        const sorted = [...sessions].sort(
          (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
        );
        const latest = sorted[0]!;
        const emailLeads = leads.filter((l) => l.email.toLowerCase() === email);
        return {
          email,
          name: sorted.find((s) => s.visitorName)?.visitorName || email,
          company: sorted.find((s) => s.company)?.company || "",
          firstSeen: sorted[sorted.length - 1]!.startedAt,
          lastSeen: latest.endedAt || latest.startedAt,
          sessions: sorted,
          totalMessages: sorted.reduce((n, s) => n + s.messageCount, 0),
          latestPage: sorted.find((s) => s.pageUri)?.pageUri,
          bookedCall: sorted.some((s) => s.calendlyTriggered),
          ticketRefs: sorted.map((s) => s.supportTicketRef).filter((r): r is string => Boolean(r)),
          latestRating: sorted.find((s) => typeof s.feedbackRating === "number")?.feedbackRating,
          inquiry:
            emailLeads.find((l) => l.serviceInterest === "Spark Chatbot") || emailLeads[0],
        };
      })
      .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime());
  }, [chatSessions, leads]);

  const weekAgo = loadedAt - 7 * 24 * 60 * 60 * 1000;
  const stats = {
    total: chatLeads.length,
    thisWeek: chatLeads.filter((l) => new Date(l.firstSeen).getTime() >= weekAgo).length,
    booked: chatLeads.filter((l) => l.bookedCall).length,
    tickets: chatLeads.filter((l) => l.ticketRefs.length > 0).length,
  };

  const q = search.trim().toLowerCase();
  const visible = chatLeads.filter((l) => {
    if (filter === "new" && (l.inquiry?.status ?? "new") !== "new") return false;
    if (filter === "booked" && !l.bookedCall) return false;
    if (filter === "ticket" && l.ticketRefs.length === 0) return false;
    if (!q) return true;
    return [l.name, l.email, l.company, l.latestPage || ""].some((v) => v.toLowerCase().includes(q));
  });

  const filterCounts: Record<LeadFilter, number> = {
    all: chatLeads.length,
    new: chatLeads.filter((l) => (l.inquiry?.status ?? "new") === "new").length,
    booked: stats.booked,
    ticket: stats.tickets,
  };

  const handleExport = () => {
    onExportCSV(
      visible.map((l) => ({
        name: l.name,
        email: l.email,
        company: l.company,
        status: l.inquiry?.status ?? "new",
        firstSeen: l.firstSeen,
        lastSeen: l.lastSeen,
        conversations: l.sessions.length,
        messages: l.totalMessages,
        latestPage: l.latestPage || "",
        bookedCall: l.bookedCall ? "yes" : "no",
        supportTickets: l.ticketRefs.join(" "),
        latestRating: l.latestRating ?? "",
      })),
      "saasnova_chatbot_leads"
    );
  };

  const statCards = [
    { label: "Chatbot leads", value: stats.total, icon: Users, tone: "text-[#008BF8] bg-[#008BF8]/10" },
    { label: "New this week", value: stats.thisWeek, icon: Bot, tone: "text-[#FA0F9C] bg-[#FA0F9C]/10" },
    { label: "Booked a call", value: stats.booked, icon: CalendarCheck, tone: "text-emerald-600 bg-emerald-50" },
    { label: "Raised a ticket", value: stats.tickets, icon: Headphones, tone: "text-amber-600 bg-amber-50" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="p-4 rounded-xl bg-white border border-slate-200/85 flex items-center gap-3">
            <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${tone}`}>
              <Icon className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xl font-bold text-[#0F1923] leading-none">{value}</p>
              <p className="text-[11px] text-slate-500 mt-1">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3 p-3 rounded-xl bg-white border border-slate-200/85">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, company, or page..."
              className="w-full h-9 pl-9 pr-8 rounded-lg border border-slate-200 text-xs bg-[#F5F7FB]/60 focus:bg-white focus:border-[#008BF8] focus:outline-hidden transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 h-9 px-3.5 rounded-lg bg-white hover:bg-[#F5F7FB] border border-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>
        <div className="flex items-center gap-1 overflow-x-auto pt-1 border-t border-slate-100">
          {(
            [
              ["all", "All"],
              ["new", "Not contacted"],
              ["booked", "Booked a call"],
              ["ticket", "Support ticket"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                filter === id ? "bg-[#008BF8] text-white" : "bg-[#F5F7FB] hover:bg-slate-200/60 text-slate-600"
              }`}
            >
              {label} ({filterCounts[id]})
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white border border-slate-200/85 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Lead</th>
                <th className="py-3 px-4">Activity</th>
                <th className="py-3 px-4">Started on</th>
                <th className="py-3 px-4">Outcomes</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((lead) => {
                const isOpen = expanded === lead.email;
                return (
                  <Fragment key={lead.email}>
                    <tr
                      onClick={() => setExpanded(isOpen ? null : lead.email)}
                      className={`transition cursor-pointer ${isOpen ? "bg-[#F5F7FB]" : "hover:bg-[#F5F7FB]/80"}`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#008BF8] to-[#FA0F9C] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                            {lead.name.slice(0, 1).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0F1923] truncate">{lead.name}</p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {[lead.company, lead.email].filter(Boolean).join(" · ")}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="font-semibold text-[#0F1923]">
                          {lead.sessions.length} chat{lead.sessions.length === 1 ? "" : "s"} · {lead.totalMessages} msgs
                        </p>
                        <p className="text-[11px] text-slate-500">Last active {relativeTime(lead.lastSeen)}</p>
                      </td>
                      <td className="py-3 px-4">
                        {lead.latestPage ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#008BF8]/8 text-[#008BF8]">
                            <Compass className="w-3 h-3 shrink-0" />
                            <span>{lead.latestPage}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {lead.bookedCall && (
                            <span className="px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-emerald-50 text-emerald-700">
                              Booked call
                            </span>
                          )}
                          {lead.ticketRefs.length > 0 && (
                            <span className="px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-amber-50 text-amber-700">
                              Ticket {lead.ticketRefs[0]}
                            </span>
                          )}
                          {typeof lead.latestRating === "number" && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-slate-100 text-slate-700">
                              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                              {lead.latestRating}/5
                            </span>
                          )}
                          {!lead.bookedCall && lead.ticketRefs.length === 0 && typeof lead.latestRating !== "number" && (
                            <span className="text-slate-400">—</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        {lead.inquiry ? (
                          <select
                            value={lead.inquiry.status}
                            onChange={(e) =>
                              void onUpdateLead(lead.inquiry!.id, { status: e.target.value as LeadStatus })
                            }
                            className="text-xs font-semibold rounded-lg border border-slate-200 px-2 py-1 bg-white cursor-pointer focus:border-[#008BF8] focus:outline-hidden"
                          >
                            {LEAD_STATUS_OPTIONS.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-[11px] text-slate-400">No enquiry record</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={`mailto:${lead.email}?subject=${encodeURIComponent("Following up on your SaaSNova chat")}`}
                            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-[#0F1923] hover:bg-[#F5F7FB] transition"
                            title="Email lead"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => onOpenTranscript(lead.sessions[0]!)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#008BF8] hover:bg-[#0077D6] text-white text-[11px] font-semibold transition cursor-pointer"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>View chat</span>
                          </button>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                          />
                        </div>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-[#F5F7FB]">
                        <td colSpan={6} className="px-4 pb-4">
                          <div className="rounded-lg bg-white border border-slate-200/85 divide-y divide-slate-100">
                            {lead.sessions.map((s) => (
                              <div key={s.id} className="flex items-start justify-between gap-3 p-3">
                                <div className="min-w-0 space-y-0.5">
                                  <p className="text-[11px] font-semibold text-slate-500">
                                    {formatDateTime(s.startedAt)} · {s.pageUri || "Unknown page"} · {s.messageCount} messages
                                  </p>
                                  <p className="text-xs text-[#0F1923] line-clamp-2">
                                    {firstVisitorQuestion(s) || "No questions asked yet."}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onOpenTranscript(s)}
                                  className="shrink-0 text-[11px] font-semibold text-[#008BF8] hover:text-[#0077D6] cursor-pointer"
                                >
                                  Open transcript
                                </button>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    <Bot className="w-7 h-7 mx-auto mb-1.5 opacity-40" />
                    {chatLeads.length === 0
                      ? "No chatbot leads yet. Visitors appear here once they share their details in the chat."
                      : "No chatbot leads match your filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
