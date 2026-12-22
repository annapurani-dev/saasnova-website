"use client";

import { useCallback, useEffect, useMemo, useState, type ComponentType } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import type { BreakdownRow } from "@/types/insights";

export const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export function formatDuration(seconds: number): string {
  const s = Math.round(seconds);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}

export function percentChange(current: number, previous: number): number | null {
  if (!previous) return null;
  return ((current - previous) / previous) * 100;
}

export function formatDay(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString([], { month: "short", day: "numeric" });
}

// ─── Data fetching ───────────────────────────────────────────────────────────

interface FetchResult<T> {
  key: string;
  data: T | null;
  error: string | null;
}

export function useAdminJson<T extends { ok: boolean; error?: string }>(url: string | null) {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<FetchResult<T> | null>(null);
  const requestKey = url ? `${url}#${reloadKey}` : null;

  useEffect(() => {
    if (!url || !requestKey) return;
    let cancelled = false;
    const fallback = "Unable to load data.";
    fetch(url, { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as T | null;
        if (!json) return { data: null, error: fallback };
        return { data: json, error: json.ok ? null : json.error ?? fallback };
      })
      .catch((error: unknown) => ({ data: null, error: error instanceof Error ? error.message : fallback }))
      .then((outcome) => {
        if (!cancelled) setResult({ key: requestKey, ...outcome });
      });
    return () => {
      cancelled = true;
    };
  }, [url, requestKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const loading = requestKey !== null && result?.key !== requestKey;
  return {
    data: result?.data ?? null,
    error: loading ? null : result?.error ?? null,
    loading,
    reload,
  };
}

// ─── Building blocks ─────────────────────────────────────────────────────────

export function DeltaLabel({
  change,
  rangeDays,
  invert = false,
}: {
  change: number | null;
  rangeDays?: number;
  invert?: boolean;
}) {
  if (change === null) return <span className="text-slate-400">No prior data</span>;
  const good = invert ? change <= 0 : change >= 0;
  return (
    <span className={good ? "text-emerald-600" : "text-rose-600"}>
      {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(0)}%
      {rangeDays ? <span className="text-slate-400"> vs prev {rangeDays}d</span> : null}
    </span>
  );
}

export function StatTile({
  label,
  value,
  change,
  rangeDays,
  invert,
  onClick,
}: {
  label: string;
  value: string;
  change: number | null;
  rangeDays?: number;
  invert?: boolean;
  onClick?: () => void;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`text-left rounded-lg border border-slate-100 bg-[#F5F7FB]/60 px-3.5 py-3 ${
        onClick ? "hover:border-[#008BF8]/40 transition-colors cursor-pointer" : ""
      }`}
    >
      <div className="text-[11px] font-medium text-slate-500">{label}</div>
      <div className="text-xl font-bold text-[#0F1923] tracking-tight mt-1">{value}</div>
      <div className="text-[10.5px] mt-0.5">
        <DeltaLabel change={change} rangeDays={rangeDays} invert={invert} />
      </div>
    </Tag>
  );
}

export function BreakdownCard({
  title,
  icon: Icon,
  rows,
  unit,
  showSublabel = false,
  capitalize = false,
  emptyText = "No data for this period.",
}: {
  title: string;
  icon: ComponentType<{ className?: string }>;
  rows: BreakdownRow[];
  unit: string;
  showSublabel?: boolean;
  capitalize?: boolean;
  emptyText?: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="rounded-lg border border-slate-100 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon className="w-3.5 h-3.5 text-slate-400" />
          <h3 className="text-xs font-bold text-[#0F1923]">{title}</h3>
        </div>
        <span className="text-[10.5px] text-slate-400">{unit}</span>
      </div>
      {rows.length === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">{emptyText}</p>
      ) : (
        <ul className="space-y-1.5">
          {rows.map((row) => (
            <li key={`${row.label}-${row.sublabel ?? ""}`} className="relative">
              <div
                className="absolute inset-y-0 left-0 rounded-md bg-[#008BF8]/8"
                style={{ width: `${(row.value / max) * 100}%` }}
              />
              <div className="relative flex items-center justify-between gap-3 px-2 py-1.5">
                <div className="min-w-0">
                  <div className={`text-xs font-medium text-slate-700 truncate ${capitalize ? "capitalize" : ""}`}>
                    {row.label}
                  </div>
                  {showSublabel && row.sublabel && (
                    <div className="text-[10.5px] text-slate-400 truncate">{row.sublabel}</div>
                  )}
                </div>
                <span className="text-xs font-semibold text-[#0F1923] shrink-0">{compact.format(row.value)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export interface TrendSeries {
  key: string;
  label: string;
  color: string;
  area?: boolean;
  dashed?: boolean;
}

const W = 800;
const H = 180;
const PAD = { top: 12, bottom: 22, left: 8, right: 8 };

export function TrendChart({
  data,
  series,
  independentScale = false,
  emptyText = "No data recorded yet.",
}: {
  data: ({ date: string } & Record<string, number | string>)[];
  series: TrendSeries[];
  independentScale?: boolean;
  emptyText?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);

  const lines = useMemo(() => {
    const value = (row: (typeof data)[number], key: string) => Number(row[key] ?? 0);
    const sharedMax = Math.max(1, ...data.flatMap((row) => series.map((s) => value(row, s.key))));
    const step = data.length > 1 ? (W - PAD.left - PAD.right) / (data.length - 1) : 0;
    return series.map((s) => {
      const max = independentScale ? Math.max(1, ...data.map((row) => value(row, s.key))) : sharedMax;
      const points = data.map(
        (row, i) => [PAD.left + i * step, PAD.top + (H - PAD.top - PAD.bottom) * (1 - value(row, s.key) / max)] as const
      );
      return { ...s, points };
    });
  }, [data, series, independentScale]);

  if (data.length === 0) {
    return <div className="h-[180px] flex items-center justify-center text-xs text-slate-400">{emptyText}</div>;
  }

  const path = (pts: readonly (readonly [number, number])[]) =>
    pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const xs = lines[0]?.points.map(([x]) => x) ?? [];
  const labelIdx = [...new Set([0, Math.floor((data.length - 1) / 2), data.length - 1])];
  const active = hover !== null ? data[hover] : null;

  return (
    <div className="relative">
      <div className="flex items-center gap-4 text-[11px] text-slate-500 mb-2">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span
              className={s.area ? "w-2.5 h-2.5 rounded-sm" : "w-2.5 h-0.5"}
              style={{ backgroundColor: s.color }}
            />
            {s.label}
          </span>
        ))}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-[180px]"
        preserveAspectRatio="none"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * W;
          let best = 0;
          xs.forEach((px, i) => {
            if (Math.abs(px - x) < Math.abs(xs[best] - x)) best = i;
          });
          setHover(best);
        }}
      >
        <defs>
          {lines
            .filter((l) => l.area)
            .map((l) => (
              <linearGradient key={l.key} id={`fill-${l.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={l.color} stopOpacity="0.28" />
                <stop offset="100%" stopColor={l.color} stopOpacity="0" />
              </linearGradient>
            ))}
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={PAD.left}
            x2={W - PAD.right}
            y1={PAD.top + (H - PAD.top - PAD.bottom) * f}
            y2={PAD.top + (H - PAD.top - PAD.bottom) * f}
            stroke="#EEF2F7"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {lines.map((l) => (
          <g key={l.key}>
            {l.area && (
              <path
                d={`${path(l.points)} L${l.points[l.points.length - 1][0]},${H - PAD.bottom} L${l.points[0][0]},${H - PAD.bottom} Z`}
                fill={`url(#fill-${l.key})`}
              />
            )}
            <path
              d={path(l.points)}
              fill="none"
              stroke={l.color}
              strokeWidth={l.area ? 2 : 1.5}
              strokeDasharray={l.dashed ? "4 3" : undefined}
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
        {hover !== null && (
          <line
            x1={xs[hover]}
            x2={xs[hover]}
            y1={PAD.top}
            y2={H - PAD.bottom}
            stroke="#94A3B8"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      <div className="flex justify-between text-[10.5px] text-slate-400 -mt-4 px-1">
        {labelIdx.map((i) => (
          <span key={i}>{formatDay(data[i].date)}</span>
        ))}
      </div>
      {active && (
        <div className="absolute top-6 right-2 rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-[11px] shadow-sm">
          <div className="font-semibold text-[#0F1923]">{formatDay(active.date)}</div>
          {series.map((s) => (
            <div key={s.key} className="text-slate-600">
              {compact.format(Number(active[s.key] ?? 0))} {s.label.toLowerCase()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export interface SetupStep {
  done: boolean;
  title: string;
  detail: string;
}

export function SetupCard({
  icon: Icon,
  title,
  description,
  steps,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
  steps: SetupStep[];
}) {
  return (
    <div className="py-2 flex flex-col sm:flex-row gap-5 items-start">
      <div className="w-10 h-10 rounded-xl bg-[#008BF8]/10 text-[#008BF8] flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" />
      </div>
      <div className="space-y-3 min-w-0">
        <div>
          <h3 className="text-sm font-bold text-[#0F1923]">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{description}</p>
        </div>
        <ul className="space-y-2">
          {steps.map((step) => (
            <li key={step.title} className="flex items-start gap-2">
              {step.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-px" />
              ) : (
                <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-px" />
              )}
              <div>
                <div className="text-xs font-semibold text-slate-700">{step.title}</div>
                <div className="text-[11px] text-slate-500">{step.detail}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="py-8 text-center space-y-3">
      <p className="text-xs text-rose-600 max-w-lg mx-auto">{message}</p>
      <button type="button" onClick={onRetry} className="text-xs font-semibold text-[#008BF8] hover:underline cursor-pointer">
        Try again
      </button>
    </div>
  );
}

export function PanelSkeleton({ tiles = 6 }: { tiles?: number }) {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {Array.from({ length: tiles }).map((_, i) => (
          <div key={i} className="h-[74px] rounded-lg bg-slate-100" />
        ))}
      </div>
      <div className="h-[180px] rounded-lg bg-slate-100" />
    </div>
  );
}
