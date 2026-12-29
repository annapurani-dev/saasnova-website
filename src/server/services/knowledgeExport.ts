import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";
import { getSiteLinkById, resourcePaths, siteLinkPath } from "@/lib/siteLinks";

export interface ExportedKnowledgeFile {
  key: string;
  title: string;
  /** Real site path this content appears on, or "" for site-wide content. */
  pageUrl: string;
  body: string;
  source: "website" | "company_docs" | "upload";
}

function toMarkdownSection(title: string, body: string): string {
  return `# ${title}\n\n${body.trim()}\n`;
}

function hashContent(body: string): string {
  return createHash("sha256").update(body).digest("hex").slice(0, 16);
}

const PAGE_LINK_IDS: Record<string, string> = {
  "/": "home",
  "/about": "about",
  "/careers": "careers",
  "/contact": "contact",
  "/partners": "partners-cloud",
  "/resources": "resources",
  "/support": "support",
  "/solutions/storefront": "storefront",
  "/solutions/growth-programs": "programs",
  "/solutions/fractional-operators": "services",
  "/solutions/systems-ops": "gtm-ops",
};

const SECTION_LINK_IDS: Record<string, Record<string, string>> = {
  "/": {
    trust: "home-trust",
    "how-we-execute": "home-execution",
    solutions: "home-solutions",
    testimonials: "home-testimonials",
    "storefront-launch": "storefront",
  },
  "/about": { team: "about-team", founder: "about-founder", journey: "about-journey", clients: "about-clients" },
  "/careers": { "open-roles": "careers-roles", "open-application": "careers-apply" },
  "/contact": { "inquiry-form": "contact-message" },
  "/support": { "ticket-portal": "support-ticket" },
  "/partners": { "alliance-hero": "partners-alliances" },
  "/resources": {
    "channel-blog": "resources-blog",
    "channel-show": "resources-show",
    "channel-case-studies": "resources-cases",
    "channel-events": "resources-events",
    "channel-news": "resources-news",
  },
  "/solutions/storefront": { ecosystem: "storefront-ecosystem" },
  "/solutions/growth-programs": { ignite: "ignite", supernova: "supernova", novax: "novax" },
  "/solutions/fractional-operators": { pdmaas: "pdmaas", pmmaas: "pmmaas", palaas: "palaas" },
  "/solutions/systems-ops": { prmaas: "prmaas", pcmaas: "pcmaas" },
};

const STYLE_KEY =
  /(color|class|icon|image|avatar|initials|bg$|border|hover|href|link|url|src|style|placeholder|theme|accent|visuals|formconfig|^id$|^logo$|^quotelogo$|^num$|^number$)/i;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function humanize(key: string) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
}

/** Render CMS JSON as readable markdown, leaving out styling, images and links. */
function jsonToMarkdown(value: unknown, depth = 0): string {
  if (value == null || value === "" || typeof value === "boolean") return "";
  if (typeof value === "string") {
    return /^(https?:|mailto:|tel:|\/|#|bg-|text-)/.test(value.trim()) ? "" : value.trim();
  }
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) {
    return value
      .map((item) => jsonToMarkdown(item, depth + 1))
      .filter(Boolean)
      .map((item) => (item.includes("\n") ? item : `- ${item}`))
      .join("\n");
  }
  return Object.entries(asRecord(value))
    .filter(([key]) => !STYLE_KEY.test(key))
    .map(([key, child]) => {
      const text = jsonToMarkdown(child, depth + 1);
      if (!text) return "";
      return text.includes("\n") ? `${humanize(key)}:\n${text}` : `${humanize(key)}: ${text}`;
    })
    .filter(Boolean)
    .join("\n");
}

function htmlToText(html: string | null | undefined) {
  return (html || "")
    .replace(/<\/(p|h[1-6]|li|div)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function pageKeyBase(slug: string) {
  return `website/pages${slug === "/" ? "/home" : slug}`;
}

export async function buildWebsiteKnowledgeFiles(): Promise<ExportedKnowledgeFile[]> {
  const files: ExportedKnowledgeFile[] = [];

  const [pages, globals, blogs, caseStudies, episodes, webinars, events, news, careers] =
    await Promise.all([
      prisma.sitePage.findMany({
        where: { status: "published" },
        include: { sections: { orderBy: { sortOrder: "asc" } } },
      }),
      prisma.globalConfig.findMany({ where: { NOT: { key: { startsWith: "kb_local:" } } } }),
      prisma.blogPost.findMany({ where: { status: "published" } }),
      prisma.caseStudy.findMany({ where: { status: "published" } }),
      prisma.showEpisode.findMany({ where: { status: "published" } }),
      prisma.webinar.findMany({ where: { status: "published" } }),
      prisma.eventItem.findMany({ where: { status: "published" } }),
      prisma.newsItem.findMany({ where: { status: "published" } }),
      prisma.careerRole.findMany({ where: { status: "published" } }),
    ]);

  const add = (key: string, title: string, pageUrl: string, parts: unknown[]) => {
    const body = parts
      .map((part) => (typeof part === "string" ? part.trim() : ""))
      .filter(Boolean)
      .join("\n\n");
    if (!body) return;
    files.push({ key, title, pageUrl, body: toMarkdownSection(title, body), source: "website" });
  };

  for (const page of pages) {
    const pageId = PAGE_LINK_IDS[page.slug];
    const sectionIds = SECTION_LINK_IDS[page.slug] || {};
    const rootParts: unknown[] = [
      page.heroEyebrow,
      page.heroTitle,
      page.heroSubtitle,
      page.metaDescription,
    ];

    for (const s of page.sections) {
      const text = [
        s.eyebrow,
        s.headline,
        s.subtitle,
        s.body,
        Array.isArray(s.bullets)
          ? (s.bullets as unknown[]).filter((b) => typeof b === "string").map((b) => `- ${b}`).join("\n")
          : null,
        jsonToMarkdown(s.cards),
      ]
        .filter(Boolean)
        .join("\n\n");
      if (!text) continue;

      const sectionId = pageId ? sectionIds[s.sectionKey] : undefined;
      if (sectionId && sectionId !== pageId) {
        const link = getSiteLinkById(sectionId)!;
        add(`${pageKeyBase(page.slug)}/${sectionId}.md`, `${link.label} · ${s.name}`, link.path, [text]);
      } else {
        rootParts.push(`## ${s.name}\n\n${text}`);
      }
    }

    if (pageId) {
      add(`${pageKeyBase(page.slug)}.md`, page.title, siteLinkPath(pageId), rootParts);
    } else {
      // Site-wide content (e.g. announcement and footer) has no page of its own.
      const name = page.slug.replace(/^\/+/, "").replace(/[^a-zA-Z0-9_-]/g, "-");
      add(`website/site-wide/${name}.md`, page.title, "", rootParts);
    }
  }

  const globalsMap: Record<string, unknown> = {};
  for (const row of globals) globalsMap[row.key] = row.configData;

  const addGlobal = (name: string, linkId: string, value: unknown) => {
    if (!value) return;
    const link = getSiteLinkById(linkId)!;
    add(`website/content/${name}.md`, link.label, link.path, [jsonToMarkdown(value)]);
  };

  const solutions = asRecord(globalsMap.solutions_data);
  const solutionGroups: [string, string, string][] = [
    ["growthPrograms", "programs", "programs"],
    ["fractionalOperators", "services", "services"],
    ["systemsOps", "systems", "gtm-ops"],
  ];
  for (const [groupKey, itemsKey, pageId] of solutionGroups) {
    const { [itemsKey]: items, ...rest } = asRecord(solutions[groupKey]);
    addGlobal(pageId, pageId, rest);
    for (const [itemId, item] of Object.entries(asRecord(items))) {
      const linkId = getSiteLinkById(itemId) ? itemId : pageId;
      addGlobal(`${pageId}-${itemId}`, linkId, item);
    }
  }
  const { stories, ...storefrontRest } = asRecord(solutions.storefront);
  addGlobal("storefront-ecosystem", "storefront-ecosystem", storefrontRest);
  addGlobal("storefront-testimonials", "storefront-testimonials", stories);

  const about = asRecord(globalsMap.about_page_data);
  const aboutIds: Record<string, string> = {
    hero: "about",
    journey: "about-journey",
    founder: "about-founder",
    team: "about-team",
    clients: "about-clients",
    philosophy: "about",
  };
  for (const [part, value] of Object.entries(about)) {
    addGlobal(`about-${part}`, aboutIds[part] || "about", value);
  }

  const partnerIds: Record<string, string> = {
    "aws-gtm": "partner-aws",
    "azure-gtm": "partner-azure",
    "gcp-gtm": "partner-gcp",
    saasify: "partner-saasify",
    workspan: "partner-workspan",
    pronix: "partner-pronix",
    carahsoft: "partner-carahsoft",
  };
  const dossiers = asRecord(globalsMap.partners_registry).dossiers;
  if (Array.isArray(dossiers)) {
    for (const dossier of dossiers.map(asRecord)) {
      const id = String(dossier.id || "");
      if (!id) continue;
      const fallback = dossier.category === "cloud-gtm" ? "partners-cloud" : "partners-alliances";
      addGlobal(`partner-${id}`, partnerIds[id] || fallback, dossier);
    }
  }

  addGlobal("careers-culture", "careers", globalsMap.careers_config);
  addGlobal("home-execution", "home-execution", globalsMap.home_execution_engine);
  addGlobal("home-solutions", "home-solutions", globalsMap.home_solutions_hub);
  addGlobal("home-testimonials", "home-testimonials", globalsMap.home_testimonials);
  addGlobal("home-storefront", "storefront", globalsMap.home_storefront);
  addGlobal("resource-spotlight", "resources-show", globalsMap.resource_spotlight);

  for (const blog of blogs) {
    const paragraphs = Array.isArray(blog.contentParagraphs)
      ? (blog.contentParagraphs as string[]).join("\n\n")
      : "";
    add(`website/resources/blog-${blog.slug}.md`, blog.title, resourcePaths.blog(blog.slug), [
      blog.summary,
      paragraphs || htmlToText(blog.htmlContent),
    ]);
  }

  for (const study of caseStudies) {
    add(
      `website/resources/case-${study.id}.md`,
      `${study.client} — ${study.title}`,
      resourcePaths.caseStudy(study.id),
      [study.subtitle, study.situation, study.challenge, study.solution, study.benefits, study.quoteText]
    );
  }

  for (const episode of episodes) {
    add(
      `website/resources/episode-${episode.id}.md`,
      episode.title,
      resourcePaths.episode(episode.id, episode.isWebinar),
      [`${episode.isWebinar ? "Webinar" : "Show episode"} ${episode.episodeNumber} · ${episode.tag} · ${episode.duration}`, episode.description]
    );
  }

  const episodeVideos = new Set(episodes.map((e) => e.youtubeId));
  for (const webinar of webinars) {
    if (episodeVideos.has(webinar.youtubeId)) continue;
    add(`website/resources/webinar-${webinar.id}.md`, webinar.title, siteLinkPath("resources-webinars"), [
      webinar.description,
      `Speaker: ${webinar.speaker}`,
    ]);
  }

  for (const event of events) {
    add(`website/resources/event-${event.id}.md`, event.title, siteLinkPath("resources-events"), [
      event.description,
      `${event.dateLabel} · ${event.location}`,
    ]);
  }

  for (const item of news) {
    add(`website/resources/news-${item.id}.md`, item.title, resourcePaths.news(item.id), [
      item.summary,
      jsonToMarkdown(item.article),
    ]);
  }

  for (const role of careers) {
    add(`website/careers/${role.slug}.md`, role.fullTitle, resourcePaths.role(role.slug), [
      `${role.cardLocation} · ${role.workMode}`,
      role.cardSummary,
      role.aboutRole,
      role.howToApply,
    ]);
  }

  return files.map((f) => ({
    ...f,
    body: f.body + `\n\n<!-- checksum:${hashContent(f.body)} -->\n`,
  }));
}

export async function upsertKnowledgeDocumentMeta(
  file: ExportedKnowledgeFile,
  uploadedBy?: string
) {
  const checksumMatch = file.body.match(/checksum:([a-f0-9]+)/);
  return prisma.knowledgeDocument.upsert({
    where: { s3Key: file.key },
    create: {
      title: file.title,
      source: file.source,
      s3Key: file.key,
      contentType: "text/markdown",
      byteSize: Buffer.byteLength(file.body, "utf8"),
      pageUrl: file.pageUrl || null,
      checksum: checksumMatch?.[1] || null,
      status: "published",
      uploadedBy: uploadedBy || "system",
      lastSyncedAt: new Date(),
    },
    update: {
      title: file.title,
      byteSize: Buffer.byteLength(file.body, "utf8"),
      pageUrl: file.pageUrl || null,
      checksum: checksumMatch?.[1] || null,
      status: "published",
      lastSyncedAt: new Date(),
      uploadedBy: uploadedBy || "system",
    },
  });
}
