"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookPlus,
  CalendarCheck,
  Clock,
  Compass,
  Download,
  ExternalLink,
  Headphones,
  Mail,
  MapPin,
  MessageSquare,
  RefreshCw,
  Save,
  Search,
  Send,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type {
  ChatSessionItem,
  ChatSessionReviewStatus,
} from "@/types/admin";
import {
  formatChatPageLabel,
  getSessionTopic,
} from "@/server/services/chatAnalytics";
import { CHAT_OUTCOMES, getChatOutcome } from "@/lib/chatOutcomes";

interface AdminChatSessionsViewProps {
  chatSessions: ChatSessionItem[];
  selectedChatSession: ChatSessionItem | null;
  onSelectChatSession: (session: ChatSessionItem) => void;
  sessionIdFilter?: string[] | null;
  sessionFilterLabel?: string | null;
  onClearSessionIdFilter?: () => void;
  isRefreshing?: boolean;
  onRefresh?: () => Promise<void> | void;
  onUpdateSessionTriage?: (
    id: string,
    updates: { reviewStatus?: ChatSessionReviewStatus; reviewNotes?: string }
  ) => Promise<void> | void;
  onDeleteSession?: (id: string) => Promise<void> | void;
  onCreateDocFromQuestion?: (questionText: string, topic: string) => void;
}

type QueueTab = "all" | "needs_review" | "conversions" | "support" | "qa_only";
type ReviewFilter = "all" | ChatSessionReviewStatus;

function formatSessionTimestamp(raw: string): string {
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return raw;
  return new Date(parsed).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDuration(seconds?: number): string {
  if (typeof seconds !== "number" || seconds < 0) return "";
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
}

function getReviewBadgeStyle(status?: ChatSessionReviewStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case "reviewed":
      return {
        label: "Reviewed",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "follow_up":
      return {
        label: "Follow-up",
        className: "bg-amber-50 text-amber-800 border-amber-200",
      };
    case "archived":
      return {
        label: "Archived",
        className: "bg-slate-100 text-slate-600 border-slate-200",
      };
    default:
      return {
        label: "New",
        className: "bg-[#008BF8]/10 text-[#008BF8] border-[#008BF8]/25",
      };
  }
}

export default function AdminChatSessionsView({
  chatSessions,
  selectedChatSession,
  onSelectChatSession,
  sessionIdFilter,
  sessionFilterLabel,
  onClearSessionIdFilter,
  isRefreshing = false,
  onRefresh,
  onUpdateSessionTriage,
  onDeleteSession,
  onCreateDocFromQuestion,
}: AdminChatSessionsViewProps) {
  const [queueTab, setQueueTab] = useState<QueueTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");
  const [topicFilter, setTopicFilter] = useState<string>("all");
  const [pageFilter, setPageFilter] = useState<string>("all");
  const [drawerSessionId, setDrawerSessionId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // If drilled down from Analytics to a single exact session, open its drawer
  useEffect(() => {
    if (sessionIdFilter && sessionIdFilter.length === 1) {
      setDrawerSessionId(sessionIdFilter[0]);
      setQueueTab("all");
    } else if (sessionIdFilter && sessionIdFilter.length > 1) {
      setDrawerSessionId(null);
      setQueueTab("all");
    }
  }, [sessionIdFilter]);

  const queueCounts = useMemo(() => {
    let needs_review = 0;
    let conversions = 0;
    let support = 0;
    let qa_only = 0;

    for (const s of chatSessions) {
      const rev = s.reviewStatus || "new";
      if (rev === "new" || rev === "follow_up") needs_review++;
      const outcome = getChatOutcome(s);
      if (CHAT_OUTCOMES[outcome].highIntent) conversions++;
      if (s.supportTicketRef) support++;
      if (outcome === "contact" || outcome === "qa_only") qa_only++;
    }

    return {
      all: chatSessions.length,
      needs_review,
      conversions,
      support,
      qa_only,
    };
  }, [chatSessions]);

  const uniqueTopics = useMemo(() => {
    return Array.from(new Set(chatSessions.map((s) => getSessionTopic(s)))).sort();
  }, [chatSessions]);

  const uniquePages = useMemo(() => {
    return Array.from(
      new Set(chatSessions.map((s) => formatChatPageLabel(s.pageUri)))
    ).sort();
  }, [chatSessions]);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const idSet =
      sessionIdFilter && sessionIdFilter.length > 0
        ? new Set(sessionIdFilter)
        : null;

    return chatSessions.filter((s) => {
      if (idSet && !idSet.has(s.id)) return false;

      const rev = s.reviewStatus || "new";
      if (queueTab === "needs_review" && rev !== "new" && rev !== "follow_up") {
        return false;
      }
      const outcome = getChatOutcome(s);
      if (queueTab === "conversions" && !CHAT_OUTCOMES[outcome].highIntent) {
        return false;
      }
      if (queueTab === "support" && !s.supportTicketRef) {
        return false;
      }
      if (queueTab === "qa_only" && outcome !== "contact" && outcome !== "qa_only") {
        return false;
      }

      if (reviewFilter !== "all" && rev !== reviewFilter) return false;

      const sessionTopic = getSessionTopic(s);
      if (topicFilter !== "all" && sessionTopic !== topicFilter) return false;

      const pageLabel = formatChatPageLabel(s.pageUri);
      if (pageFilter !== "all" && pageLabel !== pageFilter) return false;

      if (!q) return true;
      const inMeta = [
        s.sessionId,
        s.visitorId,
        s.visitorName || "",
        s.company || "",
        s.leadEmail || "",
        s.supportTicketRef || "",
        s.visitorLocation || "",
        pageLabel,
        sessionTopic,
        s.reviewNotes || "",
      ].some((val) => val.toLowerCase().includes(q));

      if (inMeta) return true;
      return s.messages.some((m) => m.text.toLowerCase().includes(q));
    });
  }, [
    chatSessions,
    sessionIdFilter,
    queueTab,
    reviewFilter,
    topicFilter,
    pageFilter,
    searchQuery,
  ]);

  const activeTranscript = useMemo(() => {
    if (!drawerSessionId) return null;
    return (
      chatSessions.find((s) => s.id === drawerSessionId) ??
      (selectedChatSession?.id === drawerSessionId ? selectedChatSession : null)
    );
  }, [drawerSessionId, chatSessions, selectedChatSession]);

  useEffect(() => {
    setConfirmDeleteId(null);
    setDraftNotes(activeTranscript?.reviewNotes || "");
  }, [activeTranscript?.id, activeTranscript?.reviewNotes]);

  useEffect(() => {
    if (!drawerSessionId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerSessionId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerSessionId]);

  const handleOpenRow = (session: ChatSessionItem) => {
    onSelectChatSession(session);
    setDrawerSessionId(session.id);
  };

  const handleExportSessionTxt = (session: ChatSessionItem) => {
    const lines = [
      `SaaSNova Spark AI Transcript — ${session.sessionId}`,
      `Visitor: ${session.visitorName || session.visitorId}`,
      session.company ? `Company: ${session.company}` : null,
      session.leadEmail ? `Email: ${session.leadEmail}` : null,
      session.feedbackRating ? `Feedback: ${session.feedbackRating}/5` : null,
      session.feedbackComment ? `Feedback comment: ${session.feedbackComment}` : null,
      `Topic: ${getSessionTopic(session)}`,
      `Entry Page: ${formatChatPageLabel(session.pageUri)}`,
      `Started: ${formatSessionTimestamp(session.startedAt)}`,
      `Review Status: ${session.reviewStatus || "new"}`,
      session.reviewNotes ? `Notes: ${session.reviewNotes}` : null,
      "",
      "--- MESSAGES ---",
      ...session.messages.map(
        (m) =>
          `[${formatSessionTimestamp(m.timestamp)}] ${
            m.sender === "visitor" ? "Visitor" : "Spark AI"
          }: ${m.text}`
      ),
    ].filter((line): line is string => line !== null);

    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `spark_session_${session.sessionId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    reviewFilter !== "all" ||
    topicFilter !== "all" ||
    pageFilter !== "all" ||
    queueTab !== "all";

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1923] tracking-tight">
            Chatbot Sessions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Triage Spark AI visitor conversations, review lead/booking outcomes, and inspect full transcripts.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onRefresh && (
            <button
              type="button"
              onClick={() => void onRefresh()}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white hover:bg-[#F5F7FB] border border-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-slate-500 ${
                  isRefreshing ? "animate-spin text-[#008BF8]" : ""
                }`}
              />
              <span>Refresh</span>
            </button>
          )}
        </div>
      </div>

      {/* Deep-link question/topic filter banner from Analytics */}
      {sessionIdFilter && sessionIdFilter.length > 0 && (
        <div className="px-4 py-2.5 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-3 text-xs">
          <span className="text-sky-900">
            Filtered to <strong>{filteredSessions.length}</strong> session(s) for:{" "}
            <strong>{sessionFilterLabel}</strong>
          </span>
          <button
            type="button"
            onClick={onClearSessionIdFilter}
            className="text-xs font-semibold text-[#008BF8] hover:underline cursor-pointer shrink-0"
          >
            Show All Sessions
          </button>
        </div>
      )}

      {/* Triage Queue + Filters */}
      <div className="bg-white rounded-xl border border-slate-200/85 p-3 space-y-3">
        <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-slate-100">
          {(
            [
              { id: "all", label: `All Sessions (${queueCounts.all})` },
              { id: "needs_review", label: `Needs Review (${queueCounts.needs_review})` },
              { id: "conversions", label: `High Intent (${queueCounts.conversions})` },
              { id: "support", label: `Support (${queueCounts.support})` },
              { id: "qa_only", label: `General Questions (${queueCounts.qa_only})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setQueueTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                queueTab === tab.id
                  ? "bg-[#0F1923] text-white"
                  : "bg-[#F5F7FB] hover:bg-slate-200/60 text-slate-600"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search visitor, email, question, topic, or notes..."
              className="w-full h-9 pl-9 pr-8 rounded-lg border border-slate-200 bg-[#F5F7FB]/60 focus:bg-white focus:border-[#008BF8] focus:outline-hidden text-xs text-slate-800 placeholder:text-slate-400 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {uniqueTopics.length > 1 && (
              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 bg-white focus:border-[#008BF8] focus:outline-hidden cursor-pointer"
              >
                <option value="all">All Topics</option>
                {uniqueTopics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            )}

            {uniquePages.length > 1 && (
              <select
                value={pageFilter}
                onChange={(e) => setPageFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 bg-white focus:border-[#008BF8] focus:outline-hidden cursor-pointer"
              >
                <option value="all">All Entry Pages</option>
                {uniquePages.map((pg) => (
                  <option key={pg} value={pg}>
                    {pg}
                  </option>
                ))}
              </select>
            )}

            <select
              value={reviewFilter}
              onChange={(e) => setReviewFilter(e.target.value as ReviewFilter)}
              className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 bg-white focus:border-[#008BF8] focus:outline-hidden cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="follow_up">Follow-up</option>
              <option value="archived">Archived</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setQueueTab("all");
                  setSearchQuery("");
                  setReviewFilter("all");
                  setTopicFilter("all");
                  setPageFilter("all");
                }}
                className="h-9 px-2.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-[#008BF8] hover:bg-slate-50 cursor-pointer transition"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Full-Width Sessions Table */}
      <div className="bg-white rounded-xl border border-slate-200/85 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Visitor / Lead</th>
                <th className="py-3 px-4">Topic &amp; Opening Question</th>
                <th className="py-3 px-4">Entry Page</th>
                <th className="py-3 px-4">Outcome</th>
                <th className="py-3 px-4">Depth</th>
                <th className="py-3 px-4">Started</th>
                <th className="py-3 px-4">Review Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSessions.map((session) => {
                const topic = getSessionTopic(session);
                const firstPrompt = session.messages.find(
                  (m) => m.sender === "visitor"
                )?.text;
                const durationStr = formatDuration(session.durationSeconds);
                const revStatus = session.reviewStatus || "new";
                const isUnread = revStatus === "new";
                const reviewStyle = getReviewBadgeStyle(revStatus);

                return (
                  <tr
                    key={session.id}
                    onClick={() => handleOpenRow(session)}
                    className={`hover:bg-[#F5F7FB]/80 transition cursor-pointer ${
                      activeTranscript?.id === session.id ? "bg-sky-50/50" : ""
                    }`}
                  >
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0F1923] flex items-center gap-1.5">
                        {isUnread && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#008BF8] shrink-0"
                            title="New unreviewed chat"
                          />
                        )}
                        <span className="truncate max-w-[200px]">
                          {session.visitorName || session.leadEmail || session.visitorId}
                        </span>
                      </p>
                      {session.visitorName && (
                        <p className="text-[11px] text-slate-500 truncate max-w-[220px]">
                          {[session.company, session.leadEmail].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      <p className="text-[11px] font-mono text-slate-400">
                        {session.sessionId}
                        {session.visitorLocation ? ` · ${session.visitorLocation}` : ""}
                      </p>
                    </td>

                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-semibold text-slate-800">{topic}</p>
                      {firstPrompt ? (
                        <p className="text-[11px] text-slate-500 truncate">
                          &ldquo;{firstPrompt}&rdquo;
                        </p>
                      ) : (
                        <p className="text-[11px] text-slate-400">No prompt text</p>
                      )}
                    </td>

                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {formatChatPageLabel(session.pageUri)}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex flex-wrap items-center gap-1">
                        {(() => {
                          const outcome = CHAT_OUTCOMES[getChatOutcome(session)];
                          return (
                            <span
                              title={outcome.description}
                              className={`px-2 py-0.5 rounded border text-[10.5px] font-semibold ${outcome.className}`}
                            >
                              {outcome.label}
                            </span>
                          );
                        })()}
                        {session.supportTicketRef && (
                          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10.5px] font-semibold">
                            {session.supportTicketRef}
                          </span>
                        )}
                        {session.feedbackRating && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10.5px] font-semibold">
                            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                            {session.feedbackRating}/5
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {session.messageCount} msgs
                      {durationStr ? ` · ${durationStr}` : ""}
                    </td>

                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {formatSessionTimestamp(session.startedAt)}
                    </td>

                    <td
                      className="py-3 px-4 whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {onUpdateSessionTriage ? (
                        <select
                          value={revStatus}
                          onChange={(e) =>
                            void onUpdateSessionTriage(session.id, {
                              reviewStatus: e.target
                                .value as ChatSessionReviewStatus,
                            })
                          }
                          className="text-xs font-semibold rounded-lg border border-slate-200 px-2 py-1 bg-white cursor-pointer focus:border-[#008BF8] focus:outline-hidden"
                        >
                          <option value="new">New</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="follow_up">Follow-up</option>
                          <option value="archived">Archived</option>
                        </select>
                      ) : (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${reviewStyle.className}`}
                        >
                          {reviewStyle.label}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredSessions.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <MessageSquare className="w-7 h-7 text-slate-300 mx-auto mb-1.5" />
                    <p className="text-xs font-medium text-slate-500">
                      No chatbot sessions match these filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-Over Transcript Drawer (matches Enquiries & Careers pattern) */}
      {activeTranscript && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex justify-end"
          onClick={() => setDrawerSessionId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col"
          >
            {/* Drawer Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3 bg-[#F8FAFD] shrink-0">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#008BF8]">
                    {activeTranscript.sessionId}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    · {formatSessionTimestamp(activeTranscript.startedAt)}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#0F1923] mt-0.5 truncate">
                  {activeTranscript.visitorName ||
                    activeTranscript.leadEmail ||
                    activeTranscript.visitorId}
                </h2>
                {activeTranscript.visitorName && (
                  <p className="text-xs text-slate-500 truncate">
                    {[activeTranscript.company, activeTranscript.leadEmail]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleExportSessionTxt(activeTranscript)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                  title="Download conversation transcript"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Export .txt</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDrawerSessionId(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white cursor-pointer"
                  aria-label="Close session drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Metadata Grid + Quick Actions */}
            <div className="px-6 py-3.5 border-b border-slate-100 bg-white space-y-3 shrink-0">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Topic
                  </span>
                  <span className="font-semibold text-[#0F1923]">
                    {getSessionTopic(activeTranscript)}
                  </span>
                </div>

                <div>
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Entry Page
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                    <Compass className="w-3 h-3 text-[#008BF8]" />
                    {formatChatPageLabel(activeTranscript.pageUri)}
                  </span>
                </div>

                <div>
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Depth &amp; Duration
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-700">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {activeTranscript.messageCount} msgs
                    {formatDuration(activeTranscript.durationSeconds)
                      ? ` · ${formatDuration(activeTranscript.durationSeconds)}`
                      : ""}
                  </span>
                </div>

                <div>
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Location
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-700">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {activeTranscript.visitorLocation || "Unspecified"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {(() => {
                  const outcome = CHAT_OUTCOMES[getChatOutcome(activeTranscript)];
                  return (
                    <span
                      title={outcome.description}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-semibold ${outcome.className}`}
                    >
                      {outcome.label}
                    </span>
                  );
                })()}

                {activeTranscript.leadCaptured && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold">
                    <Users className="w-3 h-3" />
                    <span>Contact saved</span>
                  </span>
                )}

                {activeTranscript.calendlyTriggered && !activeTranscript.bookedCall && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FA0F9C]/10 border border-[#FA0F9C]/20 text-[#FA0F9C] text-[11px] font-semibold">
                    <CalendarCheck className="w-3 h-3" />
                    <span>Booking link shown</span>
                  </span>
                )}

                {activeTranscript.supportTicketRef && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                    <Headphones className="w-3 h-3" />
                    <span>Ticket {activeTranscript.supportTicketRef}</span>
                  </span>
                )}

                {onCreateDocFromQuestion && (() => {
                  const firstVisitorPrompt = activeTranscript.messages.find(
                    (m) => m.sender === "visitor"
                  )?.text;
                  if (!firstVisitorPrompt) return null;
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerSessionId(null);
                        onCreateDocFromQuestion(
                          firstVisitorPrompt,
                          getSessionTopic(activeTranscript)
                        );
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold cursor-pointer transition"
                    >
                      <BookPlus className="w-3 h-3" />
                      <span>Add FAQ to Knowledge Base</span>
                    </button>
                  );
                })()}

                {activeTranscript.leadEmail && (
                  <a
                    href={`mailto:${activeTranscript.leadEmail}?subject=Following up from your SaaSNova Spark chat`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#008BF8] hover:bg-[#0077D6] text-white text-[11px] font-semibold transition ml-auto"
                  >
                    <Mail className="w-3 h-3" />
                    <span>Email Lead</span>
                    <Send className="w-3 h-3" />
                  </a>
                )}
              </div>

              {(activeTranscript.feedbackRating || activeTranscript.endReason) && (
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                      Visitor feedback
                    </span>
                    {activeTranscript.feedbackRating ? (
                      <span className="inline-flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((v) => (
                          <Star
                            key={v}
                            className={`w-3.5 h-3.5 ${
                              v <= (activeTranscript.feedbackRating || 0)
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        ))}
                      </span>
                    ) : (
                      <span className="text-slate-500">Skipped</span>
                    )}
                    {activeTranscript.endReason && (
                      <span className="text-slate-400">
                        · Ended{" "}
                        {activeTranscript.endReason === "abandoned"
                          ? "when the visitor left"
                          : activeTranscript.endReason === "inactive"
                          ? "after inactivity"
                          : activeTranscript.endReason === "closed"
                            ? "by closing the chat"
                            : "by visitor"}
                      </span>
                    )}
                  </div>
                  {activeTranscript.feedbackComment && (
                    <p className="mt-1 text-slate-700">&ldquo;{activeTranscript.feedbackComment}&rdquo;</p>
                  )}
                </div>
              )}
            </div>

            {/* Scrollable Conversation Thread */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3.5 bg-white">
              {activeTranscript.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.sender === "visitor" ? "items-start" : "items-end"
                  }`}
                >
                  <div className="flex items-center gap-2 text-[10.5px] text-slate-400 mb-1">
                    <span className="font-semibold text-slate-500">
                      {m.sender === "visitor" ? "Visitor" : "Spark AI"}
                    </span>
                    <span>·</span>
                    <span>{formatSessionTimestamp(m.timestamp)}</span>
                  </div>

                  <div
                    className={`p-3 rounded-xl max-w-[85%] text-xs sm:text-[13px] leading-relaxed ${
                      m.sender === "visitor"
                        ? "bg-[#F5F7FB] text-[#0F1923] border border-slate-200/70"
                        : "bg-[#008BF8] text-white"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.text}</p>

                    {m.citations && m.citations.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-white/25 flex flex-wrap gap-1">
                        {m.citations.map((cite) => (
                          <span
                            key={cite}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/15 text-[10.5px] font-medium text-white"
                          >
                            <ExternalLink className="w-2.5 h-2.5" />
                            {cite}
                          </span>
                        ))}
                      </div>
                    )}

                    {m.actions && m.actions.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-white/20 flex flex-wrap gap-1">
                        {m.actions.map((act, idx) => (
                          <span
                            key={`${act.label}-${idx}`}
                            className="px-2 py-0.5 rounded bg-slate-900/20 text-[10px] font-semibold text-white"
                          >
                            CTA: {act.label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Sticky Triage Footer */}
            {(onUpdateSessionTriage || onDeleteSession) && (
              <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 space-y-3 text-xs shrink-0">
                {onUpdateSessionTriage && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="font-semibold text-slate-700">
                        Review Status &amp; Team Notes
                      </label>
                      <select
                        value={activeTranscript.reviewStatus || "new"}
                        onChange={(e) =>
                          void onUpdateSessionTriage(activeTranscript.id, {
                            reviewStatus: e.target
                              .value as ChatSessionReviewStatus,
                          })
                        }
                        className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold bg-white text-slate-800 focus:border-[#008BF8] focus:outline-hidden cursor-pointer"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="follow_up">Follow-up Needed</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <textarea
                        rows={2}
                        value={draftNotes}
                        onChange={(e) => setDraftNotes(e.target.value)}
                        placeholder="Enter follow-up notes"
                        className="flex-1 rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:border-[#008BF8] focus:outline-hidden resize-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void onUpdateSessionTriage(activeTranscript.id, {
                            reviewNotes: draftNotes,
                          })
                        }
                        className="h-9 px-3.5 rounded-lg bg-[#0F1923] hover:bg-slate-800 text-white font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0 self-end"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Note</span>
                      </button>
                    </div>
                  </div>
                )}

                {onDeleteSession && (
                  <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between">
                    {confirmDeleteId === activeTranscript.id ? (
                      <div className="w-full p-2.5 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-rose-800">
                          Permanently delete this session and its messages?
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const targetId = activeTranscript.id;
                              setConfirmDeleteId(null);
                              setDrawerSessionId(null);
                              void onDeleteSession(targetId);
                            }}
                            className="h-7 px-2.5 rounded bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-7 px-2.5 rounded border border-slate-200 bg-white text-slate-600 text-[11px] font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(activeTranscript.id)}
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Session</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
