import { sendGAEvent } from "@next/third-parties/google";
import type { KeyEventName } from "@/lib/analyticsEvents";

export function trackEvent(name: KeyEventName, params: Record<string, string | number | undefined> = {}) {
  if (typeof window === "undefined" || !process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) return;
  if (window.location.pathname.startsWith("/admin")) return;
  sendGAEvent("event", name, { page_path: window.location.pathname, ...params });
}
