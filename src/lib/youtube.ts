export const DEFAULT_BRIEFING_VIDEO_ID = "x75hrIBKPj8";

export function parseYouTubeId(raw?: string | null): string | null {
  const value = raw?.trim();
  if (!value) return null;
  if (/^[\w-]{11}$/.test(value)) return value;
  if (!/youtu\.?be/i.test(value)) return null;
  try {
    const url = new URL(value.startsWith("http") ? value : `https://${value}`);
    if (url.hostname.includes("youtu.be")) {
      return url.pathname.replace(/^\//, "").split("/")[0] || null;
    }
    const v = url.searchParams.get("v");
    if (v) return v;
    return url.pathname.match(/\/(?:embed|shorts|live)\/([^/?#]+)/)?.[1] ?? null;
  } catch {
    return null;
  }
}

export function briefingEmbedUrl(link?: string | null): string {
  const id = parseYouTubeId(link) ?? DEFAULT_BRIEFING_VIDEO_ID;
  return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1`;
}
