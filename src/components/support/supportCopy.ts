import type { WebsitePageContent } from "@/types/admin";

export function resolveSupportCopy(pageContent?: WebsitePageContent | null) {
  const directSection = pageContent?.sections?.find((s) => s.id === "sla");
  const formSection = pageContent?.sections?.find((s) => s.id === "ticket-portal");
  const directMeta = (directSection?.meta || {}) as Record<string, string | undefined>;

  const heroEyebrow = pageContent?.heroEyebrow || "SaaSNova Help Desk";
  const heroTitle = pageContent?.heroTitle || "Help for SaaSNova clients.";
  const heroSubtitle =
    pageContent?.heroSubtitle ||
    "Raise a ticket or reach your engagement manager directly. We respond within 24 hours.";

  const directHeading = directSection?.headline || "Direct Contact Info";
  const directSubtitle =
    directSection?.subtitle ||
    "For technical support, billing inquiries, or program assistance, reach out directly to our dedicated support inbox.";
  const supportEmail = directMeta.supportEmail || "support@saasnova.ai";
  const supportPhone = directMeta.phone || "+1 (201) 755-5369";

  const formHeading = formSection?.headline || "Submit a Request";
  const formSubtitle =
    formSection?.subtitle ||
    "For immediate assistance, please describe your issue below. Our execution team responds within 24 hours.";

  return {
    heroEyebrow,
    heroTitle,
    heroSubtitle,
    directHeading,
    directSubtitle,
    supportEmail,
    supportPhone,
    formHeading,
    formSubtitle,
  };
}
