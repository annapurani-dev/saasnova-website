"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Gauge, Laptop, Loader2, Play, Smartphone, Unlink } from "lucide-react";
import type { LinkCheckIssue, PageSpeedResult, PageSpeedStrategy, SiteHealthResponse } from "@/types/insights";
import { ErrorState } from "./shared";

function scoreClass(score: number | null): string {
  if (score === null) return "text-slate-400 border-slate-200";
  if (score >= 90) return "text-emerald-600 border-emerald-400";
  if (score >= 50) return "text-amber-600 border-amber-400";
  return "text-rose-600 border-rose-400";
}

function Score({ value }: { value: number | null }) {
  return (
    <span
      className={`inline-flex w-9 h-9 rounded-full border-[2.5px] items-center justify-center text-[11px] font-bold ${scoreClass(value)}`}
    >
      {value ?? "–"}
    </span>
  );
}

function fmtSeconds(ms: number | null): string {
  return ms === null ? "–" : `${(ms / 1000).toFixed(1)}s`;
}

function PageSpeedTable({ results }: { results: PageSpeedResult[] }) {
  const [strategy, setStrategy] = useState<PageSpeedStrategy>("mobile");
  const rows = results.filter((r) => r.strategy === strategy);
  return (
    <div className="rounded-lg border border-slate-100 p-4 overflow-x-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Gauge className="w-3.5 h-3.5 text-slate-400" />
          <h3 className="text-xs font-bold text-[#0F1923]">Google PageSpeed scores</h3>
        </div>
        <div className="flex items-center p-0.5 rounded-lg bg-slate-100">
          {(["mobile", "desktop"] as const).map((s) => {
            const Icon = s === "mobile" ? Smartphone : Laptop;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setStrategy(s)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize cursor-pointer ${
                  strategy === s ? "bg-white text-[#0F1923] shadow-xs" : "text-slate-500"
                }`}
              >
                <Icon className="w-3 h-3" /> {s}
              </button>
            );
          })}
        </div>
      </div>
      <table className="w-full text-xs">
        <thead>
          <tr className="text-[10.5px] text-slate-400">
            <th className="text-left font-medium pb-2">Page</th>
            <th className="font-medium pb-2 px-2">Speed</th>
            <th className="font-medium pb-2 px-2">Accessibility</th>
            <th className="font-medium pb-2 px-2">Best practices</th>
            <th className="font-medium pb-2 px-2">SEO</th>
            <th className="font-medium pb-2 px-2 whitespace-nowrap">Main content loads</th>
            <th className="font-medium pb-2 px-2 whitespace-nowrap">Layout shift</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.path} className="text-center">
              <td className="text-left py-2 pr-2 font-medium text-slate-700">{row.path}</td>
              {row.error ? (
                <td colSpan={6} className="py-2 text-[11px] text-amber-600 text-left px-2">
                  {row.error}
                </td>
              ) : (
                <>
                  <td className="py-2 px-2"><Score value={row.performance} /></td>
                  <td className="py-2 px-2"><Score value={row.accessibility} /></td>
                  <td className="py-2 px-2"><Score value={row.bestPractices} /></td>
                  <td className="py-2 px-2"><Score value={row.seo} /></td>
                  <td className="py-2 px-2 text-slate-600">{fmtSeconds(row.lcpMs)}</td>
                  <td className="py-2 px-2 text-slate-600">{row.cls === null ? "–" : row.cls.toFixed(2)}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[10.5px] text-slate-400 mt-3">
        90+ is good, 50–89 needs work, under 50 is poor. Google aims for main content in under 2.5s and layout shift under 0.1.
      </p>
    </div>
  );
}

function IssueList({ issues, tone }: { issues: LinkCheckIssue[]; tone: "broken" | "unverified" }) {
  return (
    <ul className="divide-y divide-slate-100">
      {issues.map((issue) => (
        <li key={issue.url} className="py-2 px-1 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-700 break-all">{issue.url}</div>
            <div className="text-[10.5px] text-slate-400 truncate">Used in: {issue.foundIn.join(" · ")}</div>
          </div>
          <span
            className={`shrink-0 text-[10.5px] font-semibold px-2 py-0.5 rounded-md ${
              tone === "broken" ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-700"
            }`}
          >
            {issue.status ? `${issue.status} · ` : ""}
            {issue.reason}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function HealthTab({
  data,
  error,
  loading,
  reload,
}: {
  data: SiteHealthResponse | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
}) {
  const [starting, setStarting] = useState(false);
  const [showUnverified, setShowUnverified] = useState(false);
  const running = Boolean(data?.running) || starting;

  useEffect(() => {
    if (!data?.running) return;
    const timer = setTimeout(reload, 4000);
    return () => clearTimeout(timer);
  }, [data, reload]);

  const runCheck = async () => {
    setStarting(true);
    try {
      await fetch("/api/admin/insights/health", { method: "POST", cache: "no-store" });
    } finally {
      setStarting(false);
      reload();
    }
  };

  if (!data && !loading && error) return <ErrorState message={error} onRetry={reload} />;
  const report = data?.report ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-500">
          {report ? (
            <>
              Last checked{" "}
              <span className="font-semibold text-slate-700">
                {new Date(report.checkedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
              </span>{" "}
              · speed tested on <span className="font-semibold text-slate-700">{report.siteUrl}</span>
            </>
          ) : (
            "Checks page speed with Google PageSpeed and scans every image and link in the website content for breakages."
          )}
        </div>
        <button
          type="button"
          onClick={() => void runCheck()}
          disabled={running}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1923] text-white text-xs font-semibold hover:bg-[#1c2b3a] disabled:opacity-60 cursor-pointer"
        >
          {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          {running ? "Checking…" : report ? "Run again" : "Run health check"}
        </button>
      </div>

      {running && (
        <div className="rounded-lg border border-[#008BF8]/20 bg-[#008BF8]/5 px-4 py-3 text-xs text-slate-600">
          Testing 5 key pages on mobile and desktop and checking every image and link. This takes 1–3 minutes, and you
          can keep working while it runs.
        </div>
      )}

      {data?.error && !running && <p className="text-xs text-rose-600">{data.error}</p>}

      {report && (
        <>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-100 bg-[#F5F7FB]/60 px-3.5 py-3">
              <div className="text-[11px] font-medium text-slate-500">Images & links checked</div>
              <div className="text-xl font-bold text-[#0F1923] mt-1">{report.links.checked}</div>
            </div>
            <div className="rounded-lg border border-slate-100 bg-[#F5F7FB]/60 px-3.5 py-3">
              <div className="text-[11px] font-medium text-slate-500">Broken</div>
              <div className={`text-xl font-bold mt-1 ${report.links.broken.length ? "text-rose-600" : "text-emerald-600"}`}>
                {report.links.broken.length}
              </div>
            </div>
            <div className="rounded-lg border border-slate-100 bg-[#F5F7FB]/60 px-3.5 py-3">
              <div className="text-[11px] font-medium text-slate-500">Couldn&apos;t verify</div>
              <div className="text-xl font-bold text-amber-600 mt-1">{report.links.unverified.length}</div>
            </div>
          </div>

          <PageSpeedTable results={report.pageSpeed} />

          <div className="rounded-lg border border-slate-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Unlink className="w-3.5 h-3.5 text-slate-400" />
              <h3 className="text-xs font-bold text-[#0F1923]">Broken images & links</h3>
            </div>
            {report.links.broken.length === 0 ? (
              <p className="flex items-center gap-1.5 text-xs text-emerald-600 py-2">
                <CheckCircle2 className="w-4 h-4" /> Every image and link in the website content works.
              </p>
            ) : (
              <IssueList issues={report.links.broken} tone="broken" />
            )}
            {report.links.unverified.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUnverified((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {showUnverified ? "Hide" : "Show"} {report.links.unverified.length} links that couldn&apos;t be verified
                  automatically (usually sites like LinkedIn that block bots)
                </button>
                {showUnverified && <IssueList issues={report.links.unverified} tone="unverified" />}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
