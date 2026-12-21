"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Download,
  ExternalLink,
  MapPin,
  RefreshCw,
  Save,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import type {
  CareerApplicationItem,
  CareerApplicationStatus,
} from "@/types/admin";

interface AdminCareerApplicationsViewProps {
  applications: CareerApplicationItem[];
  focusApplicationId?: string | null;
  onClearFocusApplication?: () => void;
  seenNotificationSet?: Set<string>;
  onMarkRecordViewed?: (notifId: string) => void;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  onUpdateApplication: (
    id: string,
    updates: { status?: CareerApplicationStatus; notes?: string }
  ) => Promise<void> | void;
  onDeleteApplication: (id: string) => Promise<void> | void;
  onExportCSV: (data: object[], filename: string) => void;
}

const STATUS_OPTIONS: readonly ("all" | CareerApplicationStatus)[] = [
  "all",
  "new",
  "reviewing",
  "shortlisted",
  "hired",
  "rejected",
];

function getStatusBadgeClass(status: CareerApplicationStatus): string {
  switch (status) {
    case "new":
      return "bg-[#FA0F9C]/10 text-[#FA0F9C] border-[#FA0F9C]/25";
    case "reviewing":
      return "bg-[#008BF8]/10 text-[#008BF8] border-[#008BF8]/25";
    case "shortlisted":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "hired":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "rejected":
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

export default function AdminCareerApplicationsView({
  applications,
  focusApplicationId,
  onClearFocusApplication,
  seenNotificationSet,
  onMarkRecordViewed,
  isRefreshing = false,
  onRefresh,
  onUpdateApplication,
  onDeleteApplication,
  onExportCSV,
}: AdminCareerApplicationsViewProps) {
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CareerApplicationStatus>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!focusApplicationId) return;
    setSelectedId(focusApplicationId);
    onClearFocusApplication?.();
  }, [focusApplicationId, onClearFocusApplication]);

  const activeApp = useMemo(
    () => applications.find((a) => a.id === selectedId) ?? null,
    [applications, selectedId]
  );

  useEffect(() => {
    setConfirmDeleteId(null);
    if (activeApp) setDraftNotes(activeApp.notes || "");
    else setDraftNotes("");
  }, [selectedId, activeApp]);

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  const uniqueRoles = useMemo(() => {
    const roles = Array.from(
      new Set(applications.map((a) => a.roleTitle).filter(Boolean))
    );
    return roles.sort((a, b) => a.localeCompare(b));
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return applications.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (roleFilter !== "all" && a.roleTitle !== roleFilter) return false;
      if (!q) return true;
      return (
        `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.roleTitle.toLowerCase().includes(q) ||
        (a.location || "").toLowerCase().includes(q) ||
        a.linkedinUrl.toLowerCase().includes(q)
      );
    });
  }, [applications, statusFilter, roleFilter, searchText]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: applications.length };
    for (const st of STATUS_OPTIONS) {
      if (st !== "all") counts[st] = 0;
    }
    for (const app of applications) {
      counts[app.status] = (counts[app.status] ?? 0) + 1;
    }
    return counts;
  }, [applications]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1923] tracking-tight">
            Career Applications
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Review candidate submissions from /careers, track hiring stages, and record interview notes.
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
            onClick={() =>
              onExportCSV(applications, "saasnova_career_applications")
            }
            className="inline-flex items-center justify-center gap-2 h-9 px-3.5 rounded-lg bg-white hover:bg-[#F5F7FB] border border-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Stage KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {(["new", "reviewing", "shortlisted", "hired", "rejected"] as const).map(
          (stage) => (
            <button
              key={stage}
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === stage ? "all" : stage))
              }
              className={`text-left p-3.5 rounded-xl bg-white border transition cursor-pointer ${
                statusFilter === stage
                  ? "border-[#008BF8] ring-2 ring-[#008BF8]/15"
                  : "border-slate-200/85 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {stage}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold border capitalize ${getStatusBadgeClass(
                    stage
                  )}`}
                >
                  {stage}
                </span>
              </div>
              <p className="text-xl font-bold text-[#0F1923] mt-1.5">
                {statusCounts[stage] ?? 0}
              </p>
            </button>
          )
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200/85 rounded-xl p-3 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search candidate, email, role, or location..."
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

          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-slate-500 shrink-0">
              Role:
            </label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 bg-white focus:border-[#008BF8] focus:outline-hidden"
            >
              <option value="all">All Roles ({applications.length})</option>
              {uniqueRoles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pt-1 border-t border-slate-100">
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition cursor-pointer ${
                statusFilter === st
                  ? "bg-[#0F1923] text-white"
                  : "bg-[#F5F7FB] hover:bg-slate-200/60 text-slate-600"
              }`}
            >
              {st} ({statusCounts[st] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {/* Applications Table */}
      <div className="rounded-xl bg-white border border-slate-200/85 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
              <tr>
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Role Applied</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Profile</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredApplications.map((app) => {
                const isUnread =
                  app.status === "new" && !seenNotificationSet?.has(`car-${app.id}`);
                return (
                <tr
                  key={app.id}
                  onClick={() => {
                    onMarkRecordViewed?.(`car-${app.id}`);
                    setSelectedId(app.id);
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
                        {app.firstName} {app.lastName}
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-500">{app.email}</p>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800">
                    {app.roleTitle}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {app.location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {app.location}
                      </span>
                    ) : (
                      <span className="text-slate-400">Unspecified</span>
                    )}
                  </td>
                  <td
                    className="py-3 px-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <a
                      href={app.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#008BF8] font-semibold hover:underline"
                    >
                      <span>LinkedIn</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                    {app.submittedAt}
                  </td>
                  <td
                    className="py-3 px-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <select
                      value={app.status}
                      onChange={(e) =>
                        void onUpdateApplication(app.id, {
                          status: e.target.value as CareerApplicationStatus,
                        })
                      }
                      className="text-xs font-semibold rounded-lg border border-slate-200 px-2 py-1 bg-white cursor-pointer focus:border-[#008BF8] focus:outline-hidden"
                    >
                      <option value="new">New</option>
                      <option value="reviewing">Reviewing</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="hired">Hired</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </td>
                </tr>
                );
              })}
              {filteredApplications.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Briefcase className="w-7 h-7 mx-auto mb-1.5 opacity-40" />
                    No career applications match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Candidate Dossier Slide-Over Drawer */}
      {activeApp && (
        <div
          className="fixed inset-0 z-40 bg-[#0F1923]/30 backdrop-blur-[2px] flex justify-end"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="w-full max-w-md bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#FA0F9C]">
                  Candidate Application
                </p>
                <h2 className="text-base font-bold text-[#0F1923] mt-0.5">
                  {activeApp.firstName} {activeApp.lastName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F1923] hover:bg-[#F5F7FB] transition cursor-pointer"
                aria-label="Close application drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              <div className="p-3.5 rounded-lg bg-[#F5F7FB] border border-slate-200/70 space-y-1">
                <p className="font-semibold text-[#0F1923]">{activeApp.roleTitle}</p>
                <p className="text-slate-600">{activeApp.email}</p>
                <p className="text-slate-500">
                  {activeApp.location || "Location unspecified"} · {activeApp.submittedAt}
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-semibold text-slate-500 block">
                  Hiring Stage
                </span>
                <select
                  value={activeApp.status}
                  onChange={(e) =>
                    void onUpdateApplication(activeApp.id, {
                      status: e.target.value as CareerApplicationStatus,
                    })
                  }
                  className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white font-semibold text-slate-800 focus:border-[#008BF8] focus:outline-hidden"
                >
                  <option value="new">New</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="hired">Hired</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              {activeApp.whyRole && (
                <div className="space-y-1">
                  <span className="font-semibold text-slate-500 block">
                    Why This Role
                  </span>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50/70 p-3 rounded-lg border border-slate-100">
                    {activeApp.whyRole}
                  </p>
                </div>
              )}

              {activeApp.background && (
                <div className="space-y-1">
                  <span className="font-semibold text-slate-500 block">
                    Cloud GTM / Operator Background
                  </span>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50/70 p-3 rounded-lg border border-slate-100">
                    {activeApp.background}
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-500 block">
                  Reviewer Notes
                </label>
                <textarea
                  rows={3}
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  placeholder="Record screening feedback or next interview steps..."
                  className="w-full rounded-lg border border-slate-200 p-2.5 text-slate-800 focus:border-[#008BF8] focus:outline-hidden resize-y"
                />
                <button
                  type="button"
                  onClick={() =>
                    void onUpdateApplication(activeApp.id, { notes: draftNotes })
                  }
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                >
                  <Save className="w-3 h-3" />
                  <span>Save Notes</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                <a
                  href={activeApp.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={`mailto:${activeApp.email}?subject=SaaSNova Careers · ${activeApp.roleTitle}`}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white font-semibold"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Email Candidate</span>
                </a>
              </div>

              <div className="pt-3 border-t border-slate-100">
                {confirmDeleteId === activeApp.id ? (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-rose-800">
                      Remove this application?
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          setSelectedId(null);
                          void onDeleteApplication(activeApp.id);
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
                    onClick={() => setConfirmDeleteId(activeApp.id)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete application</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
