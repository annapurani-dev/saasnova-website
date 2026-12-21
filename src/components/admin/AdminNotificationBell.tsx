"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Briefcase,
  CalendarCheck,
  CheckCheck,
  CheckCircle2,
  Handshake,
  Headphones,
  Mail,
  RefreshCw,
  Users,
} from "lucide-react";
import type { InboxNotificationItem } from "@/types/admin";

interface NotificationCounts {
  calendly: number;
  leads: number;
  support: number;
  partners: number;
  careers: number;
  total: number;
}

export interface AlertChannelConfigPreview {
  emailConfigured: boolean;
  webhookConfigured: boolean;
  recipientPreview: string;
}

interface AdminNotificationBellProps {
  counts: NotificationCounts;
  unreadCount: number;
  notifications: InboxNotificationItem[];
  alertChannelStatus: AlertChannelConfigPreview;
  isRefreshing: boolean;
  onRefresh: () => void;
  onMarkAllRead: () => void;
  onSelectNotification: (item: InboxNotificationItem) => void;
  onOpenEnquiries: () => void;
  onOpenCareers: () => void;
}

function formatTimeAgo(iso: string): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return "Recent";
  const diffMs = Date.now() - parsed;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getKindMeta(kind: InboxNotificationItem["kind"]) {
  switch (kind) {
    case "calendly":
      return {
        label: "Call",
        Icon: CalendarCheck,
        pillClass: "bg-emerald-50 text-emerald-700",
      };
    case "leads":
      return {
        label: "Enquiry",
        Icon: Users,
        pillClass: "bg-[#008BF8]/10 text-[#008BF8]",
      };
    case "support":
      return {
        label: "Ticket",
        Icon: Headphones,
        pillClass: "bg-amber-50 text-amber-700",
      };
    case "partners":
      return {
        label: "Partner",
        Icon: Handshake,
        pillClass: "bg-cyan-50 text-cyan-700",
      };
    case "careers":
      return {
        label: "Career",
        Icon: Briefcase,
        pillClass: "bg-[#FA0F9C]/10 text-[#FA0F9C]",
      };
  }
}

export default function AdminNotificationBell({
  counts,
  unreadCount,
  notifications,
  alertChannelStatus,
  isRefreshing,
  onRefresh,
  onMarkAllRead,
  onSelectNotification,
  onOpenEnquiries,
  onOpenCareers,
}: AdminNotificationBellProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const enquiriesCount =
    counts.calendly + counts.leads + counts.support + counts.partners;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label="Inbox notifications"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`relative flex h-8.5 w-8.5 items-center justify-center rounded-lg border transition cursor-pointer ${
          open
            ? "border-[#008BF8] bg-[#008BF8]/10 text-[#008BF8]"
            : "border-slate-200/90 bg-white hover:border-[#008BF8] text-slate-600 hover:text-[#008BF8]"
        }`}
        title="Notifications & Inbox Alerts"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#FA0F9C] px-1 text-[10px] font-bold text-white shadow-xs">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="border-b border-slate-100 px-4 py-3 flex items-start justify-between gap-2 bg-[#F8FAFD]">
            <div>
              <p className="text-xs font-bold text-[#0F1923]">Notifications</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {unreadCount} unread · {enquiriesCount} open enquiries · {counts.careers} new careers
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-[#008BF8] hover:bg-white border border-transparent hover:border-slate-200 transition cursor-pointer"
                  title="Mark all unread notifications as viewed"
                >
                  <CheckCheck className="w-3 h-3" />
                  <span>Mark read</span>
                </button>
              )}
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-[#008BF8] hover:bg-white border border-transparent hover:border-slate-200 transition cursor-pointer disabled:opacity-50"
                title="Check for new submissions"
              >
                <RefreshCw
                  className={`w-3 h-3 ${isRefreshing ? "animate-spin text-[#008BF8]" : ""}`}
                />
              </button>
            </div>
          </div>

          {/* Notification Feed */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <CheckCircle2 className="w-7 h-7 text-emerald-500 mx-auto mb-1.5" />
                <p className="text-xs font-semibold text-slate-700">
                  No unread notifications.
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  You&apos;ve viewed all incoming alerts. Open items remain tracked in Enquiries &amp; Careers.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {notifications.map((item) => {
                  const meta = getKindMeta(item.kind);
                  const Icon = meta.Icon;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          onSelectNotification(item);
                        }}
                        className="w-full text-left flex gap-3 px-4 py-3 hover:bg-[#F5F7FB] transition cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.pillClass}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-[#0F1923] truncate">
                              {item.title}
                            </span>
                            <span className="shrink-0 text-[10px] font-medium text-slate-400">
                              {formatTimeAgo(item.createdAtIso)}
                            </span>
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 block truncate">
                            {meta.label} · {item.subtitle}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                            {item.detail}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Email Alert Provision Indicator + Footer Links */}
          <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between text-[10.5px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3 h-3 text-slate-400" />
              {alertChannelStatus.emailConfigured ||
              alertChannelStatus.webhookConfigured ? (
                <span className="text-emerald-700 font-semibold">
                  External alerts active
                  {alertChannelStatus.recipientPreview
                    ? ` (${alertChannelStatus.recipientPreview})`
                    : ""}
                </span>
              ) : (
                <span>Email alerts provisioned (awaiting keys in .env)</span>
              )}
            </span>
          </div>

          <div className="grid grid-cols-2 divide-x divide-slate-100 border-t border-slate-100 bg-white">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenEnquiries();
              }}
              className="px-3 py-2.5 text-center text-xs font-semibold text-slate-700 hover:text-[#008BF8] hover:bg-[#F5F7FB] transition cursor-pointer"
            >
              Enquiries{enquiriesCount > 0 ? ` (${enquiriesCount} open)` : ""}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenCareers();
              }}
              className="px-3 py-2.5 text-center text-xs font-semibold text-slate-700 hover:text-[#008BF8] hover:bg-[#F5F7FB] transition cursor-pointer"
            >
              Careers{counts.careers > 0 ? ` (${counts.careers} new)` : ""}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
