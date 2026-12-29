import { isIP } from "net";

const WINDOW_MS = 60_000;
const MAX_BUCKETS = 20_000;
const buckets = new Map<string, { count: number; resetAt: number }>();

/**
 * Each trusted proxy appends the address it saw to X-Forwarded-For, so entries
 * further left can be forged by the client. Read from the right instead.
 */
function clientIp(request: Request): string {
  const cloudFront = request.headers.get("cloudfront-viewer-address")?.trim();
  if (cloudFront && process.env.TRUST_CLOUDFRONT_VIEWER_ADDRESS === "true") {
    const ip = cloudFront.slice(0, cloudFront.lastIndexOf(":"));
    if (isIP(ip)) return ip;
  }

  const chain = (request.headers.get("x-forwarded-for") || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const hops = Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS) || 1);
  const ip = chain[Math.max(0, chain.length - hops)];
  return ip && isIP(ip) ? ip : "unknown";
}

export function clientKey(request: Request, scope: string): string {
  return `${scope}:${clientIp(request)}`;
}

function prune(now: number) {
  for (const [key, row] of buckets) {
    if (row.resetAt < now) buckets.delete(key);
  }
  while (buckets.size >= MAX_BUCKETS) {
    const oldest = buckets.keys().next().value;
    if (oldest === undefined) break;
    buckets.delete(oldest);
  }
}

export function allowRequest(key: string, max: number, windowMs = WINDOW_MS): boolean {
  const now = Date.now();
  const row = buckets.get(key);
  if (!row || row.resetAt < now) {
    if (buckets.size >= MAX_BUCKETS) prune(now);
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (row.count >= max) return false;
  row.count += 1;
  return true;
}
