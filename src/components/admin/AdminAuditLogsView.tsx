"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Clock,
  Download,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { AuditActionType, AuditLogEntry } from "@/types/admin";

interface AdminAuditLogsViewProps {
  logs: AuditLogEntry[];
  onRefresh?: () => Promise<void> | void;
}

type CategoryFilter =
  | "ALL"
  | "CONTENT"
  | "ENQUIRIES"
  | "MEDIA"
  | "AUTH"
  | "SYSTEM";

function getCategoryForAction(action: AuditActionType): Exclude<CategoryFilter, "ALL"> {
  switch (action) {
    case "CONTENT_UPDATE":
      return "CONTENT";
    case "LEAD_STATUS":
      return "ENQUIRIES";
    case "ASSET_UPLOAD":
      return "MEDIA";
    case "AUTH_LOGIN":
    case "AUTH_LOGOUT":
      return "AUTH";
    default:
      return "SYSTEM";
  }
}

function getActionBadge(action: AuditActionType): { label: string; className: string } {
  switch (action) {
    case "CONTENT_UPDATE":
      return { label: "Content Edit", className: "bg-[#008BF8]/10 text-[#008BF8]" };
    case "LEAD_STATUS":
      return { label: "Enquiry / Status", className: "bg-[#FA0F9C]/10 text-[#FA0F9C]" };
    case "ASSET_UPLOAD":
      return { label: "Media Vault", className: "bg-purple-50 text-purple-700" };
    case "AUTH_LOGIN":
      return { label: "Signed In", className: "bg-emerald-50 text-emerald-700" };
    case "AUTH_LOGOUT":
      return { label: "Signed Out", className: "bg-slate-100 text-slate-600" };
    case "SECURITY_EVENT":
      return { label: "Security", className: "bg-amber-50 text-amber-700" };
    case "SETTINGS_CHANGE":
      return { label: "Settings", className: "bg-indigo-50 text-indigo-700" };
    default:
      return { label: action, className: "bg-slate-100 text-slate-700" };
  }
}

function formatReadableTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function AdminAuditLogsView({
  logs,
  onRefresh,
}: AdminAuditLogsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [selectedOperator, setSelectedOperator] = useState<string>("ALL");
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!selectedLog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedLog(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedLog]);

  const uniqueOperators = useMemo(() => {
    return Array.from(new Set(logs.map((l) => l.operatorEmail).filter(Boolean))).sort();
  }, [logs]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      ALL: logs.length,
      CONTENT: 0,
      ENQUIRIES: 0,
      MEDIA: 0,
      AUTH: 0,
      SYSTEM: 0,
    };
    for (const log of logs) {
      counts[getCategoryForAction(log.actionType)]++;
    }
    return counts;
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((log) => {
      if (
        categoryFilter !== "ALL" &&
        getCategoryForAction(log.actionType) !== categoryFilter
      ) {
        return false;
      }
      if (selectedOperator !== "ALL" && log.operatorEmail !== selectedOperator) {
        return false;
      }
      if (!q) return true;
      return (
        log.operatorEmail.toLowerCase().includes(q) ||
        log.targetEntity.toLowerCase().includes(q) ||
        log.changeSummary.toLowerCase().includes(q) ||
        log.entityType.toLowerCase().includes(q)
      );
    });
  }, [logs, searchQuery, categoryFilter, selectedOperator]);

  const handleRefresh = async () => {
    if (!onRefresh || isRefreshing) return;
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "Timestamp",
      "Operator",
      "Role",
      "Action",
      "Target",
      "Summary",
      "Status",
    ];
    const rows = filteredLogs.map((log) => [
      log.timestamp,
      log.operatorEmail,
      log.operatorRole,
      log.actionType,
      `"${log.targetEntity.replace(/"/g, '""')}"`,
      `"${log.changeSummary.replace(/"/g, '""')}"`,
      log.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `saasnova_activity_log_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const categoryPills: { id: CategoryFilter; label: string }[] = [
    { id: "ALL", label: "All Activity" },
    { id: "CONTENT", label: "Content" },
    { id: "ENQUIRIES", label: "Enquiries" },
    { id: "MEDIA", label: "Media" },
    { id: "AUTH", label: "Logins" },
    { id: "SYSTEM", label: "System" },
  ];

  const hasFilters =
    Boolean(searchQuery) || categoryFilter !== "ALL" || selectedOperator !== "ALL";

  return (
    <div className="space-y-5">
      {/* Simple Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1923] tracking-tight">
            Activity &amp; Audit Logs
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Clean read-only timeline of team edits, media changes, enquiry updates, and sign-ins.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onRefresh && (
            <button
              type="button"
              onClick={() => void handleRefresh()}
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
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-white hover:bg-[#F5F7FB] border border-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Simple Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200/85 p-3 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by team member, page, or action..."
              className="w-full h-9 pl-9 pr-8 rounded-lg border border-slate-200 bg-[#F5F7FB]/60 focus:bg-white focus:border-[#008BF8] focus:outline-hidden text-xs text-slate-800 placeholder:text-slate-400 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {uniqueOperators.length > 1 && (
              <select
                value={selectedOperator}
                onChange={(e) => setSelectedOperator(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 bg-white focus:border-[#008BF8] focus:outline-hidden cursor-pointer max-w-[210px]"
              >
                <option value="ALL">All Team Members</option>
                {uniqueOperators.map((email) => (
                  <option key={email} value={email}>
                    {email}
                  </option>
                ))}
              </select>
            )}

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setCategoryFilter("ALL");
                  setSelectedOperator("ALL");
                }}
                className="h-9 px-3 rounded-lg text-xs font-semibold text-slate-500 hover:text-[#008BF8] hover:bg-slate-50 cursor-pointer transition"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pt-1 border-t border-slate-100">
          {categoryPills.map((pill) => {
            const active = categoryFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setCategoryFilter(pill.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-[#008BF8] text-white"
                    : "bg-[#F5F7FB] hover:bg-slate-200/60 text-slate-600"
                }`}
              >
                {pill.label} ({categoryCounts[pill.id]})
              </button>
            );
          })}
        </div>
      </div>

      {/* Simple Activity Table */}
      <div className="bg-white rounded-xl border border-slate-200/85 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Who</th>
                <th className="py-3 px-4">Activity</th>
                <th className="py-3 px-4">What Changed</th>
                <th className="py-3 px-4">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400">
                    <ShieldCheck className="w-7 h-7 mx-auto mb-1.5 opacity-40" />
                    No matching activity found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const badge = getActionBadge(log.actionType);
                  return (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      className="hover:bg-[#F5F7FB]/80 transition cursor-pointer"
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-[11px] shrink-0">
                            {log.operatorEmail.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-[#0F1923]">
                              {log.operatorEmail}
                            </p>
                            <p className="text-[11px] text-slate-400 capitalize">
                              {log.operatorRole}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>

                      <td className="py-3 px-4 max-w-md">
                        <p className="font-medium text-slate-800 leading-snug line-clamp-1">
                          {log.changeSummary}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {log.targetEntity}
                        </p>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap text-slate-500">
                        <div className="flex items-center gap-1.5 font-medium text-slate-700">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{log.relativeTime}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {formatReadableTime(log.timestamp)}
                        </p>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-2.5 bg-[#F5F7FB]/60 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
          <span>
            Showing {filteredLogs.length} of {logs.length} events
          </span>
          <span className="text-slate-400">Click any row for details</span>
        </div>
      </div>

      {/* Simple Slide-Over Detail Drawer */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-40 bg-[#0F1923]/30 backdrop-blur-[2px] flex justify-end"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="w-full max-w-md bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span
                  className={`inline-flex px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                    getActionBadge(selectedLog.actionType).className
                  }`}
                >
                  {getActionBadge(selectedLog.actionType).label}
                </span>
                <h2 className="text-base font-bold text-[#0F1923] mt-1">
                  {selectedLog.targetEntity}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F1923] hover:bg-[#F5F7FB] transition cursor-pointer"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              <div className="p-3.5 rounded-lg bg-[#F5F7FB] border border-slate-200/70 space-y-1">
                <p className="font-semibold text-[#0F1923]">
                  {selectedLog.operatorEmail}
                </p>
                <p className="text-slate-500 capitalize">
                  Role: {selectedLog.operatorRole} · {selectedLog.relativeTime}
                </p>
                <p className="text-[11px] text-slate-400">
                  {formatReadableTime(selectedLog.timestamp)}
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-semibold text-slate-500 block">Summary</span>
                <p className="text-slate-700 leading-relaxed bg-slate-50/70 p-3 rounded-lg border border-slate-100">
                  {selectedLog.changeSummary}
                </p>
              </div>

              {(selectedLog.previousValue || selectedLog.newValue) && (
                <div className="space-y-2">
                  <span className="font-semibold text-slate-500 block">
                    Changed Values
                  </span>
                  {selectedLog.previousValue && (
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-500">
                      <span className="text-[10px] font-semibold uppercase block text-slate-400">
                        Before
                      </span>
                      <p className="mt-0.5 break-all">{selectedLog.previousValue}</p>
                    </div>
                  )}
                  {selectedLog.newValue && (
                    <div className="p-2.5 rounded-lg bg-[#008BF8]/5 border border-[#008BF8]/20 text-slate-800">
                      <span className="text-[10px] font-semibold uppercase block text-[#008BF8]">
                        After
                      </span>
                      <p className="mt-0.5 font-medium break-all">{selectedLog.newValue}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 space-y-1 text-[11px] text-slate-400">
                <p>
                  <span className="font-semibold text-slate-500">Section:</span>{" "}
                  {selectedLog.entityType}
                </p>
                <p>
                  <span className="font-semibold text-slate-500">IP Address:</span>{" "}
                  {selectedLog.ipAddress}
                </p>
                <p className="truncate" title={selectedLog.userAgent}>
                  <span className="font-semibold text-slate-500">Device:</span>{" "}
                  {selectedLog.userAgent}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
