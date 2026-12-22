import type {
  AdminCareerRoleItem,
  AuditLogEntry,
  CalendlyBookingItem,
  CareerApplicationItem,
  LeadInquiryItem,
  MediaAssetItem,
  NewsletterSubscriberItem,
  PageSectionItem,
  PartnerRegistrationItem,
  SectionCardItem,
  SupportTicketItem,
  WebsitePageContent,
} from "@/types/admin";
import type {
  BlogItem,
  CaseStudyItem,
  EventItem,
  NewsItem,
  ShowEpisode,
  WebinarItem,
} from "@/components/resources/resourcesData";
import type { FullBlogArticle } from "@/components/resources/blogFullArticles";
import { formatRelativeTime } from "./audit";

export function formatEstTimestamp(date: Date): string {
  return (
    date.toLocaleString("en-CA", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).replace(",", "") + " EST"
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeSitePage(page: any): WebsitePageContent {
  return {
    id: page.id,
    slug: page.slug,
    title: page.title,
    category: page.category,
    heroEyebrow: page.heroEyebrow ?? undefined,
    heroTitle: page.heroTitle,
    heroSubtitle: page.heroSubtitle,
    heroCtaText: page.heroCtaText ?? undefined,
    heroCtaLink: page.heroCtaLink ?? undefined,
    heroSecondaryCtaText: page.heroSecondaryCtaText ?? undefined,
    heroSecondaryCtaLink: page.heroSecondaryCtaLink ?? undefined,
    heroImageUrl: page.heroImageUrl ?? undefined,
    metaTitle: page.metaTitle ?? undefined,
    metaDescription: page.metaDescription,
    lastUpdated: formatEstTimestamp(new Date(page.lastUpdated)),
    updatedBy: page.updatedBy,
    status: page.status,
    sections: Array.isArray(page.sections)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ? page.sections.map((s: any): PageSectionItem => ({
          id: s.sectionKey,
          name: s.name,
          eyebrow: s.eyebrow ?? undefined,
          headline: s.headline ?? undefined,
          subtitle: s.subtitle ?? undefined,
          body: s.body ?? undefined,
          bullets: Array.isArray(s.bullets) ? s.bullets : undefined,
          ctaText: s.ctaText ?? undefined,
          ctaLink: s.ctaLink ?? undefined,
          imageUrl: s.imageUrl ?? undefined,
          imageAlt: s.imageAlt ?? undefined,
          cards: Array.isArray(s.cards) ? (s.cards as SectionCardItem[]) : undefined,
          meta: (s.meta as Record<string, unknown>) ?? undefined,
        }))
      : [],
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeMediaAsset(asset: any): MediaAssetItem {
  return {
    id: asset.id,
    name: asset.name,
    category: asset.category,
    src: asset.src,
    alt: asset.alt,
    fileSize: asset.fileSize,
    dimensions: asset.dimensions ?? undefined,
    tags: asset.tags ?? [],
    uploadedAt: new Date(asset.uploadedAt).toISOString().slice(0, 10),
    inUseLocations: asset.inUseLocations ?? [],
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeLead(lead: any): LeadInquiryItem {
  const submitted = new Date(lead.submittedAt);
  return {
    id: lead.id,
    refCode: lead.refCode,
    firstName: lead.firstName,
    lastName: lead.lastName,
    email: lead.email,
    company: lead.company,
    targetCloud: lead.targetCloud,
    marketplaceStatus: lead.marketplaceStatus,
    serviceInterest: lead.serviceInterest,
    message: lead.message,
    submittedAt: formatEstTimestamp(submitted),
    createdAtIso: submitted.toISOString(),
    status: lead.status,
    notes: lead.notes ?? undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeCalendly(b: any): CalendlyBookingItem {
  const created = new Date(b.createdAt);
  return {
    id: b.id,
    bookingRef: b.bookingRef,
    inviteeName: b.inviteeName,
    inviteeEmail: b.inviteeEmail,
    company: b.company,
    sessionType: b.sessionType,
    scheduledTime: b.scheduledTime,
    duration: b.duration,
    sourcePage: b.sourcePage,
    triggerCta: b.triggerCta,
    host: b.host,
    status: b.status,
    meetingUrl: b.meetingUrl,
    notes: b.notes ?? undefined,
    createdAt: formatEstTimestamp(created),
    createdAtIso: created.toISOString(),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeTicket(t: any): SupportTicketItem {
  const submitted = new Date(t.submittedAt);
  return {
    id: t.id,
    ticketNumber: t.ticketNumber,
    firstName: t.firstName,
    lastName: t.lastName,
    email: t.email,
    company: t.company,
    category: t.category,
    priority: t.priority,
    message: t.message,
    submittedAt: formatEstTimestamp(submitted),
    createdAtIso: submitted.toISOString(),
    status: t.status,
    assignedTo: t.assignedTo ?? undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeSubscriber(s: any): NewsletterSubscriberItem {
  const subscribed = new Date(s.subscribedAt);
  return {
    id: s.id,
    email: s.email,
    sourcePage: s.sourcePage,
    subscribedAt: formatEstTimestamp(subscribed),
    createdAtIso: subscribed.toISOString(),
    status: s.status,
  };
}

function normalizePartnerEcosystem(raw: string | null | undefined): string {
  const val = (raw || "").trim();
  if (!val) return "Multi-Cloud";
  const lower = val.toLowerCase();
  if (lower.includes("multi-cloud") || lower.includes("multiple")) {
    return "Multi-Cloud";
  }
  const hasAws = lower.includes("aws") || lower.includes("amazon");
  const hasAzure = lower.includes("azure") || lower.includes("microsoft");
  const hasGcp = lower.includes("google") || lower.includes("gcp");
  const matched = [
    hasAws ? "AWS" : null,
    hasAzure ? "Azure" : null,
    hasGcp ? "Google Cloud" : null,
  ].filter((x): x is string => Boolean(x));

  if (matched.length === 1) return matched[0];
  if (matched.length > 1) return matched.join(", ");
  return val;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializePartner(p: any): PartnerRegistrationItem {
  const submitted = new Date(p.submittedAt);

  return {
    id: p.id,
    name: p.name,
    email: p.email,
    company: p.company,
    cloudEcosystem: normalizePartnerEcosystem(p.cloudEcosystem),
    orgType: p.orgType,
    focusArea: p.focusArea,
    jobTitle: p.jobTitle ?? undefined,
    division: p.division ?? undefined,
    officeLocation: p.officeLocation ?? undefined,
    referralSource: p.referralSource ?? undefined,
    message: p.message ?? undefined,
    submittedAt: formatEstTimestamp(submitted),
    createdAtIso: submitted.toISOString(),
    status: p.status,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeCareerApplication(app: any): CareerApplicationItem {
  const submitted = new Date(app.submittedAt);
  return {
    id: app.id,
    roleId: app.roleId ?? undefined,
    roleTitle: app.roleTitle,
    firstName: app.firstName,
    lastName: app.lastName,
    email: app.email,
    linkedinUrl: app.linkedinUrl,
    location: app.location ?? undefined,
    whyRole: app.whyRole ?? undefined,
    background: app.background ?? undefined,
    status: app.status,
    notes: app.notes ?? undefined,
    submittedAt: formatEstTimestamp(submitted),
    createdAtIso: submitted.toISOString(),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeCareerRole(r: any): AdminCareerRoleItem {
  return {
    id: r.id,
    slug: r.slug,
    code: r.code,
    shortRegion: r.shortRegion,
    title: r.title,
    fullTitle: r.fullTitle,
    applyOption: r.applyOption,
    cardLocation: r.cardLocation,
    detailLocation: r.detailLocation,
    workMode: r.workMode,
    ecosystems: Array.isArray(r.ecosystems) ? r.ecosystems : ["AWS"],
    cardSummary: r.cardSummary,
    aboutRole: r.aboutRole,
    ownership: Array.isArray(r.ownership) ? r.ownership : [],
    whoYouAreIntro: r.whoYouAreIntro ?? undefined,
    whoYouAre: Array.isArray(r.whoYouAre) ? r.whoYouAre : [],
    whoYouAreOutro: r.whoYouAreOutro ?? undefined,
    workEnvironment: Array.isArray(r.workEnvironment) ? r.workEnvironment : undefined,
    whatYouWillGain: Array.isArray(r.whatYouWillGain) ? r.whatYouWillGain : [],
    howToApply: r.howToApply,
    accent: r.accent || "sky",
    status: r.status || "published",
    sortOrder: typeof r.sortOrder === "number" ? r.sortOrder : 0,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeAuditLog(log: any): AuditLogEntry {
  const createdAt = new Date(log.createdAt);
  const entityType =
    log.entityType === "Page Content" ||
    log.entityType === "Lead Management" ||
    log.entityType === "Media Vault" ||
    log.entityType === "Authentication" ||
    log.entityType === "Security"
      ? log.entityType
      : "System";

  return {
    id: log.id,
    timestamp: createdAt.toISOString(),
    relativeTime: formatRelativeTime(createdAt),
    operatorEmail: log.operatorEmail,
    operatorRole: log.operatorRole,
    actionType: log.actionType,
    entityType,
    targetEntity: log.targetEntity,
    changeSummary: log.changeSummary,
    previousValue: log.previousValue ?? undefined,
    newValue: log.newValue ?? undefined,
    ipAddress: log.ipAddress,
    userAgent: log.userAgent,
    status: log.status,
  };
}

function formatInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}

function paragraphsToHtmlAndToc(paragraphs: string[]): {
  html: string;
  toc: { id: string; label: string }[];
} {
  const toc: { id: string; label: string }[] = [];
  const blocks: string[] = [];

  paragraphs.forEach((raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const lines = trimmed.split("\n");
    for (const line of lines) {
      const t = line.trim();
      if (!t) continue;
      if (t.startsWith("## ")) {
        const label = t.replace(/^##\s+/, "");
        const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        toc.push({ id, label });
        blocks.push(`<h2 id="${id}">${formatInlineMarkdown(label)}</h2>`);
      } else if (t.startsWith("### ")) {
        blocks.push(`<h3>${formatInlineMarkdown(t.replace(/^###\s+/, ""))}</h3>`);
      } else if (t.startsWith("> ")) {
        blocks.push(`<blockquote>${formatInlineMarkdown(t.replace(/^>\s+/, ""))}</blockquote>`);
      } else if (/^[-*]\s+/.test(t)) {
        blocks.push(`<ul><li>${formatInlineMarkdown(t.replace(/^[-*]\s+/, ""))}</li></ul>`);
      } else if (/^\d+\.\s+/.test(t)) {
        blocks.push(`<ol><li>${formatInlineMarkdown(t.replace(/^\d+\.\s+/, ""))}</li></ol>`);
      } else {
        const imgMatch = t.match(/^!\[(.*?)\]\((.*?)\)/);
        if (imgMatch) {
          blocks.push(`<div class="blog-inline-img"><img src="${imgMatch[2]}" alt="${imgMatch[1] || "Graphic"}" /></div>`);
        } else {
          blocks.push(`<p>${formatInlineMarkdown(t)}</p>`);
        }
      }
    }
  });

  return { html: `<div class="blog-body">\n${blocks.join("\n")}\n</div>`, toc };
}

const VOID_HTML_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr",
]);

/** CMS article HTML is injected raw, so a stray closing tag would close the page's own wrappers and reflow the layout. */
function balanceArticleHtml(html: string): string {
  const cleaned = html.replace(/<!--[\s\S]*?-->/g, "").replace(/(<\/div>)\s*\/div>/g, "$1");
  const open: string[] = [];
  const out = cleaned.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g, (tag, closing, rawName, selfClosing) => {
    const name = rawName.toLowerCase();
    if (VOID_HTML_TAGS.has(name) || selfClosing) return tag;
    if (!closing) {
      open.push(name);
      return tag;
    }
    const idx = open.lastIndexOf(name);
    if (idx === -1) return "";
    const unclosed = open.splice(idx);
    return unclosed.slice(1).reverse().map((n) => `</${n}>`).join("") + tag;
  });
  return out + open.reverse().map((n) => `</${n}>`).join("");
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeBlogItem(post: any): BlogItem {
  return {
    id: post.id,
    title: post.shortTitle || post.title,
    fullTitle: post.title,
    slug: post.slug,
    category: post.category,
    filterCategories: Array.isArray(post.filterCategories)
      ? post.filterCategories
      : ["all"],
    date: post.dateLabel,
    readTime: post.readTime,
    author: post.authorName,
    image: post.image,
    summary: post.summary,
    takeaways: Array.isArray(post.takeaways) ? post.takeaways : [],
    contentParagraphs: Array.isArray(post.contentParagraphs) ? post.contentParagraphs : [],
    htmlContent: post.htmlContent ? balanceArticleHtml(post.htmlContent) : undefined,
    featured: Boolean(post.featured),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeFullBlogArticle(post: any): FullBlogArticle {
  const paragraphs = Array.isArray(post.contentParagraphs)
    ? (post.contentParagraphs as string[])
    : [];
  const generated = paragraphsToHtmlAndToc(paragraphs);

  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    shortTitle: post.shortTitle || post.title,
    category: post.category,
    filterCategories: Array.isArray(post.filterCategories)
      ? post.filterCategories
      : ["all"],
    date: post.dateLabel,
    readTime: post.readTime,
    author: {
      name: post.authorName,
      role: post.authorRole || "Founder & Cloud GTM Architect",
      avatar: post.authorAvatar || "/media/headshots/jen-dawson-avatar-full.jpg",
    },
    image: post.image,
    summary: post.summary,
    takeaways: Array.isArray(post.takeaways) ? post.takeaways : [],
    featured: Boolean(post.featured),
    toc:
      post.htmlContent && Array.isArray(post.toc) && post.toc.length > 0
        ? post.toc
        : generated.toc,
    htmlContent: post.htmlContent ? balanceArticleHtml(post.htmlContent) : generated.html,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeEpisode(ep: any): ShowEpisode {
  return {
    id: ep.id,
    episodeNumber: ep.episodeNumber,
    title: ep.title,
    duration: ep.duration,
    youtubeId: ep.youtubeId,
    embedUrl: ep.embedUrl,
    description: ep.description,
    tag: ep.tag,
    isShort: Boolean(ep.isShort),
    isWebinar: Boolean(ep.isWebinar),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeCaseStudy(cs: any): CaseStudyItem {
  return {
    id: cs.id,
    client: cs.client,
    title: cs.title,
    badge: cs.badge,
    subtitle: cs.subtitle ?? undefined,
    refCode: cs.refCode ?? undefined,
    partnerTier: cs.partnerTier ?? undefined,
    beforeState: cs.beforeState ?? undefined,
    afterState: cs.afterState ?? undefined,
    logo: cs.logo,
    situation: cs.situation,
    challenge: cs.challenge,
    solution: cs.solution,
    benefits: cs.benefits,
    quoteText: cs.quoteText ?? undefined,
    quoteAuthor: cs.quoteAuthor ?? undefined,
    quoteRole: cs.quoteRole ?? undefined,
    fullContent: cs.fullContent ?? undefined,
    results: Array.isArray(cs.results) ? cs.results : [],
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeWebinar(w: any): WebinarItem {
  return {
    id: w.id,
    title: w.title,
    duration: w.duration,
    tag: w.tag,
    speaker: w.speaker,
    role: w.role,
    youtubeId: w.youtubeId,
    embedUrl: w.embedUrl,
    description: w.description,
    keyTakeaways: Array.isArray(w.keyTakeaways) ? w.keyTakeaways : [],
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeEvent(ev: any): EventItem {
  return {
    id: ev.id,
    title: ev.title,
    date: ev.dateLabel,
    location: ev.location,
    venue: ev.venue,
    description: ev.description,
    tag: ev.tag,
    isUpcoming: Boolean(ev.isUpcoming),
    image: ev.image ?? undefined,
    rsvpUrl: ev.rsvpUrl ?? undefined,
    ctaText: ev.ctaText ?? undefined,
    externalLink: ev.externalLink ?? undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeNews(n: any): NewsItem {
  return {
    id: n.id,
    title: n.title,
    category: n.category,
    date: n.dateLabel,
    location: n.location,
    summary: n.summary,
    image: n.image,
    url: n.url,
    isExternal: Boolean(n.isExternal),
    article: n.article ?? null,
  };
}
