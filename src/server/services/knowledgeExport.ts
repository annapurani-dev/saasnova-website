import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";
import { SITE_LINKS } from "@/lib/siteLinks";

export interface ExportedKnowledgeFile {
  key: string;
  title: string;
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

export async function buildWebsiteKnowledgeFiles(): Promise<ExportedKnowledgeFile[]> {
  const files: ExportedKnowledgeFile[] = [];

  const [pages, globals, blogs, caseStudies, webinars, events, news, careers] =
    await Promise.all([
      prisma.sitePage.findMany({
        where: { status: "published" },
        include: { sections: { orderBy: { sortOrder: "asc" } } },
      }),
      prisma.globalConfig.findMany(),
      prisma.blogPost.findMany({ where: { status: "published" } }),
      prisma.caseStudy.findMany({ where: { status: "published" } }),
      prisma.webinar.findMany({ where: { status: "published" } }),
      prisma.eventItem.findMany({ where: { status: "published" } }),
      prisma.newsItem.findMany({ where: { status: "published" } }),
      prisma.careerRole.findMany({ where: { status: "published" } }),
    ]);

  for (const page of pages) {
    const sectionText = page.sections
      .map((s) => {
        const bits = [
          s.eyebrow,
          s.headline,
          s.subtitle,
          s.body,
          Array.isArray(s.bullets)
            ? (s.bullets as string[]).map((b) => `- ${b}`).join("\n")
            : null,
        ].filter(Boolean);
        return bits.join("\n\n");
      })
      .join("\n\n");

    const body = toMarkdownSection(
      page.title,
      [
        `URL: ${page.slug}`,
        page.heroTitle,
        page.heroSubtitle,
        page.metaDescription,
        sectionText,
      ]
        .filter(Boolean)
        .join("\n\n")
    );

    files.push({
      key: `website/pages${page.slug === "/" ? "/home" : page.slug}.md`,
      title: page.title,
      pageUrl: page.slug,
      body,
      source: "website",
    });
  }

  const globalsMap: Record<string, unknown> = {};
  for (const row of globals) globalsMap[row.key] = row.configData;

  const solutionKeys = ["solutions_data", "about_page_data", "partners_registry", "careers_config"];
  for (const key of solutionKeys) {
    if (!globalsMap[key]) continue;
    const body = toMarkdownSection(
      `Global config: ${key}`,
      "```json\n" + JSON.stringify(globalsMap[key], null, 2) + "\n```"
    );
    files.push({
      key: `website/globals/${key}.md`,
      title: key,
      pageUrl: "/resources",
      body,
      source: "website",
    });
  }

  for (const blog of blogs) {
    const paragraphs = Array.isArray(blog.contentParagraphs)
      ? (blog.contentParagraphs as string[]).join("\n\n")
      : "";
    const body = toMarkdownSection(
      blog.title,
      [`URL: /resources?view=blog&article=${blog.slug}`, blog.summary, paragraphs]
        .filter(Boolean)
        .join("\n\n")
    );
    files.push({
      key: `website/resources/blog-${blog.slug}.md`,
      title: blog.title,
      pageUrl: `/resources?view=blog&article=${blog.slug}`,
      body,
      source: "website",
    });
  }

  for (const study of caseStudies) {
    const body = toMarkdownSection(
      `${study.client} — ${study.title}`,
      [
        `URL: /resources?view=case-studies`,
        study.situation,
        study.challenge,
        study.solution,
        study.benefits,
      ]
        .filter(Boolean)
        .join("\n\n")
    );
    files.push({
      key: `website/resources/case-${study.id}.md`,
      title: study.title,
      pageUrl: "/resources?view=case-studies",
      body,
      source: "website",
    });
  }

  for (const webinar of webinars) {
    const body = toMarkdownSection(
      webinar.title,
      [`URL: /resources?view=webinars`, webinar.description, `Speaker: ${webinar.speaker}`].join(
        "\n\n"
      )
    );
    files.push({
      key: `website/resources/webinar-${webinar.id}.md`,
      title: webinar.title,
      pageUrl: "/resources?view=webinars",
      body,
      source: "website",
    });
  }

  for (const event of events) {
    const body = toMarkdownSection(
      event.title,
      [`URL: /resources?view=events`, event.description, `${event.dateLabel} · ${event.location}`].join(
        "\n\n"
      )
    );
    files.push({
      key: `website/resources/event-${event.id}.md`,
      title: event.title,
      pageUrl: "/resources?view=events",
      body,
      source: "website",
    });
  }

  for (const item of news) {
    const body = toMarkdownSection(
      item.title,
      [`URL: /resources?view=news`, item.summary].join("\n\n")
    );
    files.push({
      key: `website/resources/news-${item.id}.md`,
      title: item.title,
      pageUrl: "/resources?view=news",
      body,
      source: "website",
    });
  }

  for (const role of careers) {
    const body = toMarkdownSection(
      role.fullTitle,
      [`URL: /careers`, role.cardSummary, role.aboutRole, role.howToApply].join("\n\n")
    );
    files.push({
      key: `website/careers/${role.slug}.md`,
      title: role.title,
      pageUrl: "/careers",
      body,
      source: "website",
    });
  }

  // Always include a static sitemap of deep links for the agent
  const sitemapBody = toMarkdownSection(
    "SaaSNova website sitemap for chatbot redirects",
    SITE_LINKS.map(
      (l) => `## ${l.label}\nPath: ${l.path}\n${l.summary}\nKeywords: ${l.keywords.join(", ")}`
    ).join("\n\n")
  );
  files.push({
    key: "website/sitemap-links.md",
    title: "Website sitemap",
    pageUrl: "/",
    body: sitemapBody,
    source: "website",
  });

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
      pageUrl: file.pageUrl,
      checksum: checksumMatch?.[1] || null,
      status: "published",
      uploadedBy: uploadedBy || "system",
      lastSyncedAt: new Date(),
    },
    update: {
      title: file.title,
      byteSize: Buffer.byteLength(file.body, "utf8"),
      pageUrl: file.pageUrl,
      checksum: checksumMatch?.[1] || null,
      status: "published",
      lastSyncedAt: new Date(),
      uploadedBy: uploadedBy || "system",
    },
  });
}
