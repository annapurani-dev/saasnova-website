import { BetaAnalyticsDataClient, protos } from "@google-analytics/data";
import { KEY_EVENT_NAMES } from "@/lib/analyticsEvents";
import type {
  BreakdownRow,
  GoogleAnalyticsStatus,
  InsightRangeDays,
  TrafficReport,
  TrafficTotals,
} from "@/types/insights";

type RunReportRequest = protos.google.analytics.data.v1beta.IRunReportRequest;
type RunReportResponse = protos.google.analytics.data.v1beta.IRunReportResponse;

export interface ServiceAccountCredentials {
  client_email: string;
  private_key: string;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const reportCache = new Map<InsightRangeDays, { expiresAt: number; report: TrafficReport }>();
let cachedClient: BetaAnalyticsDataClient | null = null;

export function readServiceAccount(): ServiceAccountCredentials | null {
  const raw = process.env.GA_SERVICE_ACCOUNT_KEY?.trim();
  if (raw) {
    const json = raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
    const parsed = JSON.parse(json) as Partial<ServiceAccountCredentials>;
    if (parsed.client_email && parsed.private_key) {
      return { client_email: parsed.client_email, private_key: parsed.private_key };
    }
    return null;
  }
  const email = process.env.GA_SERVICE_ACCOUNT_EMAIL?.trim();
  const key = process.env.GA_SERVICE_ACCOUNT_PRIVATE_KEY?.trim();
  if (email && key) {
    return { client_email: email, private_key: key.replace(/\\n/g, "\n") };
  }
  return null;
}

/** Keyless login: path to a Workload Identity Federation config file, which only works on the AWS server. */
function hasCredentialConfigFile(): boolean {
  return Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim());
}

export function hasGoogleCredentials(): boolean {
  try {
    return readServiceAccount() !== null || hasCredentialConfigFile();
  } catch {
    return false;
  }
}

export function getGoogleAnalyticsStatus(): GoogleAnalyticsStatus {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || null;
  const propertyId = process.env.GA4_PROPERTY_ID?.trim() || null;
  return {
    trackingConfigured: Boolean(measurementId),
    reportingConfigured: Boolean(propertyId && hasGoogleCredentials()),
    measurementId,
    propertyId,
  };
}

function getClient(): BetaAnalyticsDataClient {
  if (cachedClient) return cachedClient;
  const credentials = readServiceAccount();
  if (!credentials && !hasCredentialConfigFile()) {
    throw new Error("Google Analytics credentials are not configured.");
  }
  // Without explicit credentials the client reads GOOGLE_APPLICATION_CREDENTIALS itself.
  cachedClient = credentials ? new BetaAnalyticsDataClient({ credentials }) : new BetaAnalyticsDataClient();
  return cachedClient;
}

function num(value: string | null | undefined): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function totalsFromRow(values: number[]): TrafficTotals {
  const [activeUsers = 0, newUsers = 0, sessions = 0, pageViews = 0, avgSessionSeconds = 0, engagementRate = 0] = values;
  return { activeUsers, newUsers, sessions, pageViews, avgSessionSeconds, engagementRate };
}

function breakdown(response: RunReportResponse | null | undefined, withSublabel = false): BreakdownRow[] {
  return (response?.rows ?? []).map((row) => ({
    label: row.dimensionValues?.[0]?.value || "(not set)",
    sublabel: withSublabel ? row.dimensionValues?.[1]?.value || undefined : undefined,
    value: num(row.metricValues?.[0]?.value),
  }));
}

function dateRangeIndex(response: RunReportResponse | null | undefined): number {
  return (response?.dimensionHeaders ?? []).findIndex((h) => h.name === "dateRange");
}

function isoDate(gaDate: string): string {
  return `${gaDate.slice(0, 4)}-${gaDate.slice(4, 6)}-${gaDate.slice(6, 8)}`;
}

function topBy(dimension: string, metric: string, limit: number, extra: Partial<RunReportRequest> = {}): RunReportRequest {
  return {
    dimensions: [{ name: dimension }],
    metrics: [{ name: metric }],
    orderBys: [{ metric: { metricName: metric }, desc: true }],
    limit,
    ...extra,
  };
}

export async function getTrafficReport(rangeDays: InsightRangeDays): Promise<TrafficReport> {
  const cached = reportCache.get(rangeDays);
  if (cached && cached.expiresAt > Date.now()) return cached.report;

  const propertyId = process.env.GA4_PROPERTY_ID?.trim();
  if (!propertyId) throw new Error("GA4_PROPERTY_ID is not configured.");
  const property = `properties/${propertyId}`;
  const client = getClient();

  const current = { startDate: `${rangeDays - 1}daysAgo`, endDate: "today", name: "current" };
  const previous = { startDate: `${rangeDays * 2 - 1}daysAgo`, endDate: `${rangeDays}daysAgo`, name: "previous" };
  const withCurrent = (req: RunReportRequest): RunReportRequest => ({ dateRanges: [current], ...req });

  const overviewBatch: RunReportRequest[] = [
    {
      dateRanges: [current, previous],
      metrics: ["activeUsers", "newUsers", "sessions", "screenPageViews", "averageSessionDuration", "engagementRate"].map(
        (name) => ({ name })
      ),
    },
    withCurrent({
      dimensions: [{ name: "date" }],
      metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }],
      orderBys: [{ dimension: { dimensionName: "date" } }],
      keepEmptyRows: true,
    }),
    withCurrent({
      dimensions: [{ name: "pagePath" }, { name: "pageTitle" }],
      metrics: [{ name: "screenPageViews" }],
      orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
      limit: 8,
    }),
    withCurrent(topBy("sessionDefaultChannelGroup", "sessions", 8)),
    withCurrent(topBy("country", "activeUsers", 6)),
  ];

  const audienceBatch: RunReportRequest[] = [
    withCurrent(topBy("landingPage", "sessions", 8)),
    withCurrent({
      dimensions: [{ name: "sessionSource" }, { name: "sessionMedium" }],
      metrics: [{ name: "sessions" }],
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      dimensionFilter: {
        notExpression: { filter: { fieldName: "sessionSource", stringFilter: { value: "(direct)" } } },
      },
      limit: 8,
    }),
    withCurrent(topBy("city", "activeUsers", 6)),
    withCurrent(topBy("deviceCategory", "activeUsers", 4)),
    withCurrent(topBy("browser", "activeUsers", 5)),
  ];

  const behaviourBatch: RunReportRequest[] = [
    withCurrent(topBy("newVsReturning", "activeUsers", 3)),
    {
      dateRanges: [current, previous],
      dimensions: [{ name: "eventName" }],
      metrics: [{ name: "eventCount" }],
      dimensionFilter: { filter: { fieldName: "eventName", inListFilter: { values: KEY_EVENT_NAMES } } },
    },
    withCurrent(
      topBy("pagePath", "eventCount", 6, {
        dimensionFilter: { filter: { fieldName: "eventName", stringFilter: { value: "book_call_click" } } },
      })
    ),
  ];

  const [[overview], [audience], [behaviour], realtime] = await Promise.all([
    client.batchRunReports({ property, requests: overviewBatch }),
    client.batchRunReports({ property, requests: audienceBatch }),
    client.batchRunReports({ property, requests: behaviourBatch }),
    client.runRealtimeReport({ property, metrics: [{ name: "activeUsers" }] }).catch(() => null),
  ]);

  const [totalsRes, dailyRes, pagesRes, channelsRes, countriesRes] = overview.reports ?? [];
  const [landingRes, referrersRes, citiesRes, devicesRes, browsersRes] = audience.reports ?? [];
  const [newVsReturningRes, eventsRes, bookCallPagesRes] = behaviour.reports ?? [];

  const totalsByRange = new Map<string, number[]>();
  const totalsRangeIdx = Math.max(0, dateRangeIndex(totalsRes));
  for (const row of totalsRes?.rows ?? []) {
    const rangeName = row.dimensionValues?.[totalsRangeIdx]?.value ?? "current";
    totalsByRange.set(rangeName, (row.metricValues ?? []).map((m) => num(m.value)));
  }

  const eventCounts = new Map<string, { count: number; previous: number }>();
  const eventsRangeIdx = dateRangeIndex(eventsRes);
  const eventNameIdx = eventsRangeIdx === 0 ? 1 : 0;
  for (const row of eventsRes?.rows ?? []) {
    const name = row.dimensionValues?.[eventNameIdx]?.value ?? "";
    const rangeName = eventsRangeIdx >= 0 ? row.dimensionValues?.[eventsRangeIdx]?.value : "current";
    const entry = eventCounts.get(name) ?? { count: 0, previous: 0 };
    if (rangeName === "previous") entry.previous = num(row.metricValues?.[0]?.value);
    else entry.count = num(row.metricValues?.[0]?.value);
    eventCounts.set(name, entry);
  }

  const report: TrafficReport = {
    rangeDays,
    generatedAt: new Date().toISOString(),
    activeNow: realtime ? num(realtime[0].rows?.[0]?.metricValues?.[0]?.value) : null,
    totals: totalsFromRow(totalsByRange.get("current") ?? []),
    previousTotals: totalsFromRow(totalsByRange.get("previous") ?? []),
    daily: (dailyRes?.rows ?? []).map((row) => ({
      date: isoDate(row.dimensionValues?.[0]?.value ?? ""),
      users: num(row.metricValues?.[0]?.value),
      pageViews: num(row.metricValues?.[1]?.value),
    })),
    topPages: breakdown(pagesRes, true),
    landingPages: breakdown(landingRes),
    channels: breakdown(channelsRes),
    referrers: breakdown(referrersRes, true),
    countries: breakdown(countriesRes),
    cities: breakdown(citiesRes),
    devices: breakdown(devicesRes),
    browsers: breakdown(browsersRes),
    newVsReturning: breakdown(newVsReturningRes).filter((row) => row.label !== "(not set)"),
    keyEvents: KEY_EVENT_NAMES.map((name) => ({ name, ...(eventCounts.get(name) ?? { count: 0, previous: 0 }) })),
    bookCallPages: breakdown(bookCallPagesRes),
  };

  reportCache.set(rangeDays, { expiresAt: Date.now() + CACHE_TTL_MS, report });
  return report;
}
