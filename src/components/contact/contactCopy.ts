import type { WebsitePageContent } from "@/types/admin";

export const CALENDLY_URL =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws?month=2026-03";

export function resolveContactCopy(pageContent?: WebsitePageContent | null) {
  const calendarSection = pageContent?.sections?.find((s) => s.id === "diagnostic");
  const formSection = pageContent?.sections?.find((s) => s.id === "inquiry-form");
  const directMeta = (formSection?.meta || {}) as Record<string, string | undefined>;

  const heroEyebrow = pageContent?.heroEyebrow || "SaaSNova Strategy Session";
  const heroTitle =
    pageContent?.heroTitle || "Talk to us about your Cloud Marketplace GTM.";
  const heroSubtitle =
    pageContent?.heroSubtitle ||
    "A 30-minute session with Jen Dawson, Founder and CEO. You leave with a clear next step, whether you work with us or not.";

  const calendarHeadline =
    calendarSection?.headline || "Prefer to jump straight onto our calendar?";
  const calendarSubtitle =
    calendarSection?.subtitle ||
    "Book a 30-minute execution strategy session directly with Founder Jen Dawson.";
  const calendarCtaText =
    calendarSection?.ctaText || pageContent?.heroCtaText || "Open Founder Calendar";
  const calendarCtaLink =
    calendarSection?.ctaLink && calendarSection.ctaLink !== "#book"
      ? calendarSection.ctaLink
      : CALENDLY_URL;

  const directHeading = directMeta.directHeading || "Direct Contact Info";
  const directSubtitle =
    directMeta.directSubtitle ||
    "Prefer email or phone? Reach out directly to our leadership or technical desks. We respond to all inquiries within 24 hours.";
  const founderEmail = directMeta.founderEmail || "jen@saasnova.ai";
  const directPhone = directMeta.phone || "+1 (201) 755-5369";
  const marketingEmail = directMeta.marketingEmail || "marketing@saasnova.ai";
  const supportEmail = directMeta.supportEmail || "support@saasnova.ai";

  const formHeading = formSection?.headline || "Send a Message Directly";
  const formSubtitle =
    formSection?.subtitle ||
    "Tell us about your cloud marketplace goals or partnership proposals and our team will respond within 24 hours.";

  return {
    heroEyebrow,
    heroTitle,
    heroSubtitle,
    calendarHeadline,
    calendarSubtitle,
    calendarCtaText,
    calendarCtaLink,
    directHeading,
    directSubtitle,
    founderEmail,
    directPhone,
    marketingEmail,
    supportEmail,
    formHeading,
    formSubtitle,
  };
}
