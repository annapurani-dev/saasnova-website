import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { recordAuditLog } from "@/server/services/audit";
import { invalidateCacheTags } from "@/server/services/revalidate";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const {
      blogs = [],
      episodes = [],
      caseStudies = [],
      webinars = [],
      events = [],
      news = [],
    } = body;

    await prisma.$transaction(async (tx) => {
      if (Array.isArray(blogs)) {
        const ids = blogs.map((b) => String(b.id));
        await tx.blogPost.deleteMany({ where: { id: { notIn: ids } } });
        for (let i = 0; i < blogs.length; i++) {
          const b = blogs[i];
          await tx.blogPost.upsert({
            where: { id: String(b.id) },
            update: {
              slug: String(b.slug || slugify(b.title || b.id)),
              title: String(b.fullTitle || b.title || ""),
              shortTitle: String(b.title || ""),
              category: String(b.category || "AWS Strategy"),
              filterCategories: Array.isArray(b.filterCategories)
                ? b.filterCategories
                : ["all"],
              dateLabel: String(b.date || ""),
              readTime: String(b.readTime || ""),
              authorName: String(b.author || "Jen Dawson"),
              image: String(b.image || ""),
              summary: String(b.summary || ""),
              takeaways: Array.isArray(b.takeaways) ? b.takeaways : [],
              contentParagraphs: Array.isArray(b.contentParagraphs) ? b.contentParagraphs : [],
              ...(b.htmlContent !== undefined ? { htmlContent: b.htmlContent || null } : {}),
              featured: Boolean(b.featured),
              sortOrder: i,
            },
            create: {
              id: String(b.id),
              slug: String(b.slug || slugify(b.title || b.id)),
              title: String(b.fullTitle || b.title || ""),
              shortTitle: String(b.title || ""),
              category: String(b.category || "AWS Strategy"),
              filterCategories: Array.isArray(b.filterCategories)
                ? b.filterCategories
                : ["all"],
              dateLabel: String(b.date || ""),
              readTime: String(b.readTime || ""),
              authorName: String(b.author || "Jen Dawson"),
              image: String(b.image || ""),
              summary: String(b.summary || ""),
              takeaways: Array.isArray(b.takeaways) ? b.takeaways : [],
              contentParagraphs: Array.isArray(b.contentParagraphs) ? b.contentParagraphs : [],
              ...(b.htmlContent !== undefined ? { htmlContent: b.htmlContent || null } : {}),
              featured: Boolean(b.featured),
              sortOrder: i,
            },
          });
        }
      }

      if (Array.isArray(episodes)) {
        const ids = episodes.map((e) => String(e.id));
        await tx.showEpisode.deleteMany({ where: { id: { notIn: ids } } });
        for (let i = 0; i < episodes.length; i++) {
          const e = episodes[i];
          await tx.showEpisode.upsert({
            where: { id: String(e.id) },
            update: {
              episodeNumber: String(e.episodeNumber || ""),
              title: String(e.title || ""),
              duration: String(e.duration || ""),
              youtubeId: String(e.youtubeId || ""),
              embedUrl: String(e.embedUrl || ""),
              description: String(e.description || ""),
              tag: String(e.tag || ""),
              isShort: Boolean(e.isShort),
              isWebinar: Boolean(e.isWebinar),
              sortOrder: i,
            },
            create: {
              id: String(e.id),
              episodeNumber: String(e.episodeNumber || ""),
              title: String(e.title || ""),
              duration: String(e.duration || ""),
              youtubeId: String(e.youtubeId || ""),
              embedUrl: String(e.embedUrl || ""),
              description: String(e.description || ""),
              tag: String(e.tag || ""),
              isShort: Boolean(e.isShort),
              isWebinar: Boolean(e.isWebinar),
              sortOrder: i,
            },
          });
        }
      }

      if (Array.isArray(caseStudies)) {
        const ids = caseStudies.map((c) => String(c.id));
        await tx.caseStudy.deleteMany({ where: { id: { notIn: ids } } });
        for (let i = 0; i < caseStudies.length; i++) {
          const c = caseStudies[i];
          await tx.caseStudy.upsert({
            where: { id: String(c.id) },
            update: {
              client: String(c.client || ""),
              title: String(c.title || ""),
              badge: String(c.badge || ""),
              subtitle: c.subtitle ?? null,
              refCode: c.refCode ?? null,
              partnerTier: c.partnerTier ?? null,
              beforeState: c.beforeState ?? null,
              afterState: c.afterState ?? null,
              logo: String(c.logo || ""),
              situation: String(c.situation || ""),
              challenge: String(c.challenge || ""),
              solution: String(c.solution || ""),
              benefits: String(c.benefits || ""),
              quoteText: c.quoteText ?? null,
              quoteAuthor: c.quoteAuthor ?? null,
              quoteRole: c.quoteRole ?? null,
              fullContent: c.fullContent ?? null,
              results: Array.isArray(c.results) ? c.results : [],
              sortOrder: i,
            },
            create: {
              id: String(c.id),
              slug: `${slugify(c.client || c.id)}-${i}`,
              client: String(c.client || ""),
              title: String(c.title || ""),
              badge: String(c.badge || ""),
              subtitle: c.subtitle ?? null,
              refCode: c.refCode ?? null,
              partnerTier: c.partnerTier ?? null,
              beforeState: c.beforeState ?? null,
              afterState: c.afterState ?? null,
              logo: String(c.logo || ""),
              situation: String(c.situation || ""),
              challenge: String(c.challenge || ""),
              solution: String(c.solution || ""),
              benefits: String(c.benefits || ""),
              quoteText: c.quoteText ?? null,
              quoteAuthor: c.quoteAuthor ?? null,
              quoteRole: c.quoteRole ?? null,
              fullContent: c.fullContent ?? null,
              results: Array.isArray(c.results) ? c.results : [],
              sortOrder: i,
            },
          });
        }
      }

      if (Array.isArray(webinars)) {
        const ids = webinars.map((w) => String(w.id));
        await tx.webinar.deleteMany({ where: { id: { notIn: ids } } });
        for (let i = 0; i < webinars.length; i++) {
          const w = webinars[i];
          await tx.webinar.upsert({
            where: { id: String(w.id) },
            update: {
              title: String(w.title || ""),
              duration: String(w.duration || ""),
              tag: String(w.tag || ""),
              speaker: String(w.speaker || ""),
              role: String(w.role || ""),
              youtubeId: String(w.youtubeId || ""),
              embedUrl: String(w.embedUrl || ""),
              description: String(w.description || ""),
              keyTakeaways: Array.isArray(w.keyTakeaways) ? w.keyTakeaways : [],
              sortOrder: i,
            },
            create: {
              id: String(w.id),
              title: String(w.title || ""),
              duration: String(w.duration || ""),
              tag: String(w.tag || ""),
              speaker: String(w.speaker || ""),
              role: String(w.role || ""),
              youtubeId: String(w.youtubeId || ""),
              embedUrl: String(w.embedUrl || ""),
              description: String(w.description || ""),
              keyTakeaways: Array.isArray(w.keyTakeaways) ? w.keyTakeaways : [],
              sortOrder: i,
            },
          });
        }
      }

      if (Array.isArray(events)) {
        const ids = events.map((ev) => String(ev.id));
        await tx.eventItem.deleteMany({ where: { id: { notIn: ids } } });
        for (let i = 0; i < events.length; i++) {
          const ev = events[i];
          await tx.eventItem.upsert({
            where: { id: String(ev.id) },
            update: {
              title: String(ev.title || ""),
              dateLabel: String(ev.date || ""),
              location: String(ev.location || ""),
              venue: String(ev.venue || ""),
              description: String(ev.description || ""),
              tag: String(ev.tag || ""),
              isUpcoming: Boolean(ev.isUpcoming),
              image: ev.image ?? null,
              rsvpUrl: ev.rsvpUrl ?? null,
              ctaText: ev.ctaText ?? null,
              externalLink: ev.externalLink ?? null,
              sortOrder: i,
            },
            create: {
              id: String(ev.id),
              title: String(ev.title || ""),
              dateLabel: String(ev.date || ""),
              location: String(ev.location || ""),
              venue: String(ev.venue || ""),
              description: String(ev.description || ""),
              tag: String(ev.tag || ""),
              isUpcoming: Boolean(ev.isUpcoming),
              image: ev.image ?? null,
              rsvpUrl: ev.rsvpUrl ?? null,
              ctaText: ev.ctaText ?? null,
              externalLink: ev.externalLink ?? null,
              sortOrder: i,
            },
          });
        }
      }

      if (Array.isArray(news)) {
        const ids = news.map((n) => String(n.id));
        await tx.newsItem.deleteMany({ where: { id: { notIn: ids } } });
        for (let i = 0; i < news.length; i++) {
          const n = news[i];
          await tx.newsItem.upsert({
            where: { id: String(n.id) },
            update: {
              title: String(n.title || ""),
              category: String(n.category || ""),
              dateLabel: String(n.date || ""),
              location: String(n.location || ""),
              summary: String(n.summary || ""),
              image: String(n.image || ""),
              url: String(n.url || ""),
              isExternal: Boolean(n.isExternal),
              ...(n.article !== undefined ? { article: n.article ?? Prisma.DbNull } : {}),
              sortOrder: i,
            },
            create: {
              id: String(n.id),
              title: String(n.title || ""),
              category: String(n.category || ""),
              dateLabel: String(n.date || ""),
              location: String(n.location || ""),
              summary: String(n.summary || ""),
              image: String(n.image || ""),
              url: String(n.url || ""),
              isExternal: Boolean(n.isExternal),
              ...(n.article !== undefined ? { article: n.article ?? Prisma.DbNull } : {}),
              sortOrder: i,
            },
          });
        }
      }
    });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "CONTENT_UPDATE",
      entityType: "Page Content",
      targetEntity: "/resources (All Channels)",
      changeSummary: "Published updates across Resources Studio channels",
      request,
    }).catch(() => {});

    invalidateCacheTags(["resources"], ["/resources"]);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to publish resources updates." },
      { status: 500 }
    );
  }
}
