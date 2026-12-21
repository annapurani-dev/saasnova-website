const WINDOW_MS = 60_000;
const buckets = new Map<string, { count: number; resetAt: number }>();

export function clientKey(request: Request, scope: string): string {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "anon";
  return `${scope}:${ip}`;
}

export function allowRequest(key: string, maxPerMinute: number): boolean {
  const now = Date.now();
  const row = buckets.get(key);
  if (!row || row.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (row.count >= maxPerMinute) return false;
  row.count += 1;
  return true;
}
