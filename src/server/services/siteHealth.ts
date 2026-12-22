import { prisma } from "@/lib/prisma";
import type {
  LinkCheckIssue,
  PageSpeedResult,
  PageSpeedStrategy,
  SiteHealthReport,
} from "@/types/insights";

const PAGESPEED_PATHS = ["/", "/solutions", "/resources", "/about", "/contact"];
const STRATEGIES: PageSpeedStrategy[] = ["mobile", "desktop"];
const MAX_LINKS = 400;

const CONTENT_TABLES: { table: string; label: string; idColumns: string[] }[] = [
  { table: "site_pages", label: "Pages", idColumns: ["slug", "path", "id"] },
  { table: "page_sections", label: "Page sections", idColumns: ["section_key", "id"] },
  { table: "global_configs", label: "Site settings", idColumns: ["key"] },
  { table: "media_assets", label: "Media vault", idColumns: ["name", "id"] },
  { table: "blog_posts", label: "Blog posts", idColumns: ["slug", "title", "id"] },
  { table: "show_episodes", label: "Show episodes", idColumns: ["title", "id"] },
  { table: "case_studies", label: "Case studies", idColumns: ["slug", "title", "id"] },
  { table: "webinars", label: "Webinars", idColumns: ["title", "id"] },
  { table: "events", label: "Events", idColumns: ["title", "id"] },
  { table: "news_items", label: "News", idColumns: ["title", "id"] },
  { table: "career_roles", label: "Careers", idColumns: ["slug", "id"] },
];

interface HealthState {
  running: boolean;
  report: SiteHealthReport | null;
  error: string | null;
}

const globalState = globalThis as typeof globalThis & { __siteHealthState?: HealthState };
const state: HealthState = (globalState.__siteHealthState ??= { running: false, report: null, error: null });

export function getSiteHealthState(): HealthState {
  return state;
}

export function getPublicSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.saasnova.ai").replace(/\/$/, "");
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index]);
    }
  });
  await Promise.all(workers);
  return results;
}

// ─── PageSpeed Insights ──────────────────────────────────────────────────────

interface PsiAudit {
  numericValue?: number;
}
interface PsiResponse {
  lighthouseResult?: {
    categories?: Record<string, { score: number | null } | undefined>;
    audits?: Record<string, PsiAudit | undefined>;
  };
  error?: { message?: string };
}

async function runPageSpeed(siteUrl: string, path: string, strategy: PageSpeedStrategy): Promise<PageSpeedResult> {
  const params = new URLSearchParams({ url: `${siteUrl}${path}`, strategy });
  ["performance", "accessibility", "best-practices", "seo"].forEach((c) => params.append("category", c));
  const apiKey = process.env.PAGESPEED_API_KEY?.trim();
  if (apiKey) params.set("key", apiKey);

  const empty: PageSpeedResult = {
    path,
    strategy,
    performance: null,
    accessibility: null,
    bestPractices: null,
    seo: null,
    lcpMs: null,
    cls: null,
    tbtMs: null,
  };

  try {
    const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`, {
      signal: AbortSignal.timeout(90_000),
    });
    const json = (await res.json()) as PsiResponse;
    if (!res.ok || !json.lighthouseResult) {
      const message = json.error?.message ?? `PageSpeed returned ${res.status}`;
      return {
        ...empty,
        error: res.status === 429 ? "Google rate limit reached. Add PAGESPEED_API_KEY for reliable checks." : message,
      };
    }
    const { categories = {}, audits = {} } = json.lighthouseResult;
    const score = (key: string) => {
      const value = categories[key]?.score;
      return typeof value === "number" ? Math.round(value * 100) : null;
    };
    const metric = (key: string) => audits[key]?.numericValue ?? null;
    return {
      ...empty,
      performance: score("performance"),
      accessibility: score("accessibility"),
      bestPractices: score("best-practices"),
      seo: score("seo"),
      lcpMs: metric("largest-contentful-paint"),
      cls: metric("cumulative-layout-shift"),
      tbtMs: metric("total-blocking-time"),
    };
  } catch (error) {
    return { ...empty, error: error instanceof Error ? error.message : "PageSpeed check failed." };
  }
}

// ─── Broken link & image check ───────────────────────────────────────────────

function isCandidate(value: string): boolean {
  if (value.length > 500 || /\s/.test(value)) return false;
  if (/^https?:\/\//i.test(value)) return !/\/\/(localhost|127\.0\.0\.1)/i.test(value);
  return /^\/(?!\/)/.test(value) && !/^\/(api|admin)(\/|$)/.test(value);
}

function collectStrings(node: unknown, out: Set<string>) {
  if (typeof node === "string") {
    if (isCandidate(node)) out.add(node);
  } else if (Array.isArray(node)) {
    node.forEach((item) => collectStrings(item, out));
  } else if (node && typeof node === "object") {
    Object.values(node).forEach((value) => collectStrings(value, out));
  }
}

async function collectContentUrls(): Promise<Map<string, Set<string>>> {
  const found = new Map<string, Set<string>>();
  for (const { table, label, idColumns } of CONTENT_TABLES) {
    let rows: { row: Record<string, unknown> }[] = [];
    try {
      rows = await prisma.$queryRawUnsafe<{ row: Record<string, unknown> }[]>(
        `SELECT row_to_json(t) AS row FROM "${table}" t`
      );
    } catch {
      continue;
    }
    for (const { row } of rows) {
      const strings = new Set<string>();
      collectStrings(row, strings);
      const idColumn = idColumns.find((c) => typeof row[c] === "string" && row[c]);
      const where = idColumn ? `${label}: ${String(row[idColumn]).slice(0, 60)}` : label;
      for (const value of strings) {
        const key = value.startsWith("/") ? value.split("#")[0] || "/" : value;
        if (!found.has(key)) found.set(key, new Set());
        found.get(key)!.add(where);
      }
    }
  }
  return found;
}

async function checkUrl(url: string): Promise<{ status: number | null; reason: string | null; unverified?: boolean }> {
  const attempt = (method: "HEAD" | "GET") =>
    fetch(url, {
      method,
      redirect: "follow",
      signal: AbortSignal.timeout(12_000),
      headers: { "user-agent": "SaaSNova-SiteHealth/1.0 (+https://www.saasnova.ai)" },
    });
  try {
    let res = await attempt("HEAD");
    if ([403, 405, 501].includes(res.status)) res = await attempt("GET");
    if (res.ok) return { status: res.status, reason: null };
    if ([404, 410].includes(res.status)) return { status: res.status, reason: "Not found" };
    if ([401, 403, 429, 999].includes(res.status)) {
      return { status: res.status, reason: "Site blocks automated checks", unverified: true };
    }
    if (res.status >= 500) return { status: res.status, reason: "Server error" };
    return { status: res.status, reason: `HTTP ${res.status}` };
  } catch (error) {
    const message = error instanceof Error ? `${error.message} ${String((error as { cause?: unknown }).cause ?? "")}` : "";
    if (/ENOTFOUND|EAI_AGAIN/.test(message)) return { status: null, reason: "Domain not found" };
    if (/timeout|aborted/i.test(message)) return { status: null, reason: "Timed out", unverified: true };
    return { status: null, reason: "Could not connect", unverified: true };
  }
}

async function runLinkCheck(origin: string): Promise<SiteHealthReport["links"]> {
  const found = await collectContentUrls();
  const entries = [...found.entries()].slice(0, MAX_LINKS);
  const broken: LinkCheckIssue[] = [];
  const unverified: LinkCheckIssue[] = [];

  await mapLimit(entries, 8, async ([value, locations]) => {
    const url = value.startsWith("/") ? `${origin}${value}` : value;
    const result = await checkUrl(url);
    if (!result.reason) return;
    const issue: LinkCheckIssue = {
      url: value,
      status: result.status,
      reason: result.reason,
      foundIn: [...locations].slice(0, 4),
    };
    (result.unverified ? unverified : broken).push(issue);
  });

  return { checked: entries.length, broken, unverified };
}

// ─── Runner ──────────────────────────────────────────────────────────────────

export function startSiteHealthCheck(origin: string): boolean {
  if (state.running) return false;
  state.running = true;
  state.error = null;

  const siteUrl = getPublicSiteUrl();
  const jobs = PAGESPEED_PATHS.flatMap((path) => STRATEGIES.map((strategy) => ({ path, strategy })));

  void (async () => {
    try {
      const [pageSpeed, links] = await Promise.all([
        mapLimit(jobs, 3, (job) => runPageSpeed(siteUrl, job.path, job.strategy)),
        runLinkCheck(origin),
      ]);
      state.report = { checkedAt: new Date().toISOString(), siteUrl, pageSpeed, links };
    } catch (error) {
      state.error = error instanceof Error ? error.message : "Site health check failed.";
    } finally {
      state.running = false;
    }
  })();

  return true;
}
