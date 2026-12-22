export const INSIGHT_RANGES = [7, 28, 90] as const;
export type InsightRangeDays = (typeof INSIGHT_RANGES)[number];

export function parseInsightRange(value: string | null): InsightRangeDays {
  const n = Number(value ?? 28);
  return (INSIGHT_RANGES as readonly number[]).includes(n) ? (n as InsightRangeDays) : 28;
}

export interface BreakdownRow {
  label: string;
  sublabel?: string;
  value: number;
}

// ─── Google Analytics ────────────────────────────────────────────────────────

export interface TrafficTotals {
  activeUsers: number;
  newUsers: number;
  sessions: number;
  pageViews: number;
  avgSessionSeconds: number;
  engagementRate: number;
}

export interface TrafficReport {
  rangeDays: InsightRangeDays;
  generatedAt: string;
  activeNow: number | null;
  totals: TrafficTotals;
  previousTotals: TrafficTotals;
  daily: { date: string; users: number; pageViews: number }[];
  topPages: BreakdownRow[];
  landingPages: BreakdownRow[];
  channels: BreakdownRow[];
  referrers: BreakdownRow[];
  countries: BreakdownRow[];
  cities: BreakdownRow[];
  devices: BreakdownRow[];
  browsers: BreakdownRow[];
  newVsReturning: BreakdownRow[];
  keyEvents: { name: string; count: number; previous: number }[];
  bookCallPages: BreakdownRow[];
}

export interface GoogleAnalyticsStatus {
  trackingConfigured: boolean;
  reportingConfigured: boolean;
  measurementId: string | null;
  propertyId: string | null;
}

export interface AnalyticsResponse {
  ok: boolean;
  status: GoogleAnalyticsStatus;
  report: TrafficReport | null;
  error?: string;
}

// ─── Leads & conversions (database) ─────────────────────────────────────────

export interface ActivityMetric {
  key: string;
  label: string;
  current: number;
  previous: number;
}

export interface ConversionsReport {
  rangeDays: InsightRangeDays;
  generatedAt: string;
  activity: ActivityMetric[];
  totalEnquiries: number;
  previousEnquiries: number;
  bookedCalls: number;
  daily: { date: string; enquiries: number; bookings: number }[];
  sourcePages: BreakdownRow[];
  serviceInterest: BreakdownRow[];
  targetClouds: BreakdownRow[];
}

// ─── Google Search Console ───────────────────────────────────────────────────

export interface SearchTotals {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface SearchReport {
  rangeDays: InsightRangeDays;
  generatedAt: string;
  siteUrl: string;
  totals: SearchTotals;
  previousTotals: SearchTotals;
  daily: { date: string; clicks: number; impressions: number }[];
  queries: (SearchTotals & { query: string })[];
  pages: (SearchTotals & { page: string })[];
}

export interface SearchResponse {
  ok: boolean;
  configured: boolean;
  siteUrl: string | null;
  report: SearchReport | null;
  error?: string;
}

// ─── Site health ─────────────────────────────────────────────────────────────

export type PageSpeedStrategy = "mobile" | "desktop";

export interface PageSpeedResult {
  path: string;
  strategy: PageSpeedStrategy;
  performance: number | null;
  accessibility: number | null;
  bestPractices: number | null;
  seo: number | null;
  lcpMs: number | null;
  cls: number | null;
  tbtMs: number | null;
  error?: string;
}

export interface LinkCheckIssue {
  url: string;
  status: number | null;
  reason: string;
  foundIn: string[];
}

export interface SiteHealthReport {
  checkedAt: string;
  siteUrl: string;
  pageSpeed: PageSpeedResult[];
  links: {
    checked: number;
    broken: LinkCheckIssue[];
    unverified: LinkCheckIssue[];
  };
}

export interface SiteHealthResponse {
  ok: boolean;
  running: boolean;
  report: SiteHealthReport | null;
  error?: string;
}
