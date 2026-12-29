export const CALENDLY_BASE_URL =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws";

export const CALENDLY_STOREFRONT_URL =
  "https://calendly.com/jen-saasnova/aws-marketplace-storefront-strategy-meeting";

export const CALENDLY_PROFILE_URL = "https://calendly.com/jen-saasnova";

export function buildCalendlyUrl(options?: {
  sessionId?: string;
  pageUri?: string;
  month?: string;
  meeting?: "strategy" | "storefront";
}): string {
  const url = new URL(options?.meeting === "storefront" ? CALENDLY_STOREFRONT_URL : CALENDLY_BASE_URL);
  url.searchParams.set("utm_source", "chatbot");
  url.searchParams.set("utm_medium", "website");
  if (options?.sessionId) {
    url.searchParams.set("utm_content", options.sessionId);
  }
  if (options?.pageUri) {
    url.searchParams.set("utm_campaign", options.pageUri.slice(0, 64));
  }
  if (options?.month) {
    url.searchParams.set("month", options.month);
  }
  return url.toString();
}

export function extractCalendlyTracking(payload: Record<string, unknown>): {
  sourcePage?: string;
  triggerCta?: string;
  sessionId?: string;
} {
  const tracking =
    (payload.tracking as Record<string, unknown> | undefined) ||
    (payload.tracking_params as Record<string, unknown> | undefined) ||
    {};

  const utmSource = String(
    tracking.utm_source || payload.utm_source || ""
  ).toLowerCase();
  const utmContent = String(
    tracking.utm_content || payload.utm_content || ""
  );
  const utmCampaign = String(
    tracking.utm_campaign || payload.utm_campaign || ""
  );

  if (utmSource === "chatbot") {
    return {
      sourcePage: utmCampaign || "/chatbot",
      triggerCta: "Chatbot Book Strategy Session",
      sessionId: utmContent || undefined,
    };
  }

  return {};
}
