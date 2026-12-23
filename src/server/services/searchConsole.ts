import { GoogleAuth } from "google-auth-library";
import { hasGoogleCredentials, readServiceAccount } from "@/server/services/googleAnalytics";
import type { InsightRangeDays, SearchReport, SearchTotals } from "@/types/insights";

interface SearchRow {
  keys?: string[];
  clicks?: number;
  impressions?: number;
  ctr?: number;
  position?: number;
}

const DAY_MS = 86_400_000;
const CACHE_TTL_MS = 30 * 60 * 1000;
const reportCache = new Map<InsightRangeDays, { expiresAt: number; report: SearchReport }>();
let cachedClient: GoogleAuth | null = null;

export function getSearchConsoleSiteUrl(): string | null {
  return process.env.GSC_SITE_URL?.trim() || null;
}

export function isSearchConsoleConfigured(): boolean {
  return Boolean(getSearchConsoleSiteUrl() && hasGoogleCredentials());
}

function getClient(): GoogleAuth {
  if (cachedClient) return cachedClient;
  if (!hasGoogleCredentials()) throw new Error("Google credentials are not configured.");
  const credentials = readServiceAccount();
  // Without explicit credentials GoogleAuth reads GOOGLE_APPLICATION_CREDENTIALS itself.
  cachedClient = new GoogleAuth({
    ...(credentials ? { credentials } : {}),
    scopes: ["https://www.googleapis.com/auth/webmasters.readonly"],
  });
  return cachedClient;
}

function ymd(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function toTotals(row: SearchRow | undefined): SearchTotals {
  return {
    clicks: row?.clicks ?? 0,
    impressions: row?.impressions ?? 0,
    ctr: row?.ctr ?? 0,
    position: row?.position ?? 0,
  };
}

async function query(
  siteUrl: string,
  startDate: string,
  endDate: string,
  dimensions: string[],
  rowLimit = 10
): Promise<SearchRow[]> {
  const res = await getClient().request<{ rows?: SearchRow[] }>({
    url: `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    method: "POST",
    data: { startDate, endDate, dimensions, rowLimit, dataState: "all" },
  });
  return res.data.rows ?? [];
}

export async function getSearchReport(rangeDays: InsightRangeDays): Promise<SearchReport> {
  const cached = reportCache.get(rangeDays);
  if (cached && cached.expiresAt > Date.now()) return cached.report;

  const siteUrl = getSearchConsoleSiteUrl();
  if (!siteUrl) throw new Error("GSC_SITE_URL is not configured.");

  const end = new Date(Date.now() - DAY_MS);
  const start = new Date(end.getTime() - (rangeDays - 1) * DAY_MS);
  const prevEnd = new Date(start.getTime() - DAY_MS);
  const prevStart = new Date(prevEnd.getTime() - (rangeDays - 1) * DAY_MS);
  const [s, e] = [ymd(start), ymd(end)];

  const [totals, previousTotals, daily, queries, pages] = await Promise.all([
    query(siteUrl, s, e, []),
    query(siteUrl, ymd(prevStart), ymd(prevEnd), []),
    query(siteUrl, s, e, ["date"], 500),
    query(siteUrl, s, e, ["query"], 10),
    query(siteUrl, s, e, ["page"], 8),
  ]);

  const report: SearchReport = {
    rangeDays,
    generatedAt: new Date().toISOString(),
    siteUrl,
    totals: toTotals(totals[0]),
    previousTotals: toTotals(previousTotals[0]),
    daily: daily
      .map((row) => ({ date: row.keys?.[0] ?? "", clicks: row.clicks ?? 0, impressions: row.impressions ?? 0 }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    queries: queries.map((row) => ({ query: row.keys?.[0] ?? "", ...toTotals(row) })),
    pages: pages.map((row) => ({ page: row.keys?.[0] ?? "", ...toTotals(row) })),
  };

  reportCache.set(rangeDays, { expiresAt: Date.now() + CACHE_TTL_MS, report });
  return report;
}
