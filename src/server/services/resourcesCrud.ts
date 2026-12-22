import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  serializeBlogItem,
  serializeCaseStudy,
  serializeEpisode,
  serializeEvent,
  serializeNews,
  serializeWebinar,
} from "./serializers";

export type ResourceChannelType =
  | "blogs"
  | "episodes"
  | "case-studies"
  | "webinars"
  | "events"
  | "news";

export const VALID_RESOURCE_TYPES = new Set<ResourceChannelType>([
  "blogs",
  "episodes",
  "case-studies",
  "webinars",
  "events",
  "news",
]);

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function listResourcesByType(type: ResourceChannelType) {
  switch (type) {
    case "blogs": {
      const rows = await prisma.blogPost.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      });
      return rows.map(serializeBlogItem);
    }
    case "episodes": {
      const rows = await prisma.showEpisode.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      });
      return rows.map(serializeEpisode);
    }
    case "case-studies": {
      const rows = await prisma.caseStudy.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      });
      return rows.map(serializeCaseStudy);
    }
    case "webinars": {
      const rows = await prisma.webinar.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      });
      return rows.map(serializeWebinar);
    }
    case "events": {
      const rows = await prisma.eventItem.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      });
      return rows.map(serializeEvent);
    }
    case "news": {
      const rows = await prisma.newsItem.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      });
      return rows.map(serializeNews);
    }
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createResourceByType(type: ResourceChannelType, payload: any) {
  switch (type) {
    case "blogs": {
      const title = String(payload.title || "Untitled Article");
      const slug = String(payload.slug || `${slugify(title)}-${Date.now().toString().slice(-4)}`);
      const created = await prisma.blogPost.create({
        data: {
          id: payload.id || undefined,
          slug,
          title,
          shortTitle: title,
          category: String(payload.category || "AWS Strategy"),
          filterCategories: Array.isArray(payload.filterCategories)
            ? payload.filterCategories
            : ["all"],
          dateLabel: String(payload.date || "May 2026"),
          readTime: String(payload.readTime || "4 min read"),
          authorName: String(payload.author || "Jen Dawson"),
          image: String(payload.image || "/images/blogs/Blog 4 PRM.png"),
          summary: String(payload.summary || ""),
          takeaways: Array.isArray(payload.takeaways) ? payload.takeaways : [],
          contentParagraphs: Array.isArray(payload.contentParagraphs)
            ? payload.contentParagraphs
            : [],
          featured: Boolean(payload.featured),
        },
      });
      return serializeBlogItem(created);
    }
    case "episodes": {
      const created = await prisma.showEpisode.create({
        data: {
          id: payload.id || undefined,
          episodeNumber: String(payload.episodeNumber || "NEW EPISODE"),
          title: String(payload.title || "Untitled Episode"),
          duration: String(payload.duration || "20 min"),
          youtubeId: String(payload.youtubeId || ""),
          embedUrl: String(payload.embedUrl || ""),
          description: String(payload.description || ""),
          tag: String(payload.tag || "Cloud Co-Sell"),
          isShort: Boolean(payload.isShort),
          isWebinar: Boolean(payload.isWebinar),
        },
      });
      return serializeEpisode(created);
    }
    case "case-studies": {
      const client = String(payload.client || "Enterprise ISV");
      const created = await prisma.caseStudy.create({
        data: {
          id: payload.id || undefined,
          slug: `${slugify(client)}-${Date.now().toString().slice(-4)}`,
          client,
          title: String(payload.title || "Untitled Case Study"),
          badge: String(payload.badge || "AWS Marketplace"),
          subtitle: payload.subtitle ? String(payload.subtitle) : null,
          refCode: payload.refCode ? String(payload.refCode) : null,
          partnerTier: payload.partnerTier ? String(payload.partnerTier) : null,
          beforeState: payload.beforeState ? String(payload.beforeState) : null,
          afterState: payload.afterState ? String(payload.afterState) : null,
          logo: String(payload.logo || "/media/logos/cloud/aws.svg"),
          situation: String(payload.situation || ""),
          challenge: String(payload.challenge || ""),
          solution: String(payload.solution || ""),
          benefits: String(payload.benefits || ""),
          quoteText: payload.quoteText ? String(payload.quoteText) : null,
          quoteAuthor: payload.quoteAuthor ? String(payload.quoteAuthor) : null,
          quoteRole: payload.quoteRole ? String(payload.quoteRole) : null,
          fullContent: payload.fullContent ? String(payload.fullContent) : null,
          results: Array.isArray(payload.results) ? payload.results : [],
        },
      });
      return serializeCaseStudy(created);
    }
    case "webinars": {
      const created = await prisma.webinar.create({
        data: {
          id: payload.id || undefined,
          title: String(payload.title || "Untitled Webinar"),
          duration: String(payload.duration || "45 min"),
          tag: String(payload.tag || "Masterclass"),
          speaker: String(payload.speaker || "Jen Dawson"),
          role: String(payload.role || "Founder & CEO"),
          youtubeId: String(payload.youtubeId || ""),
          embedUrl: String(payload.embedUrl || ""),
          description: String(payload.description || ""),
          keyTakeaways: Array.isArray(payload.keyTakeaways)
            ? payload.keyTakeaways
            : [],
        },
      });
      return serializeWebinar(created);
    }
    case "events": {
      const created = await prisma.eventItem.create({
        data: {
          id: payload.id || undefined,
          title: String(payload.title || "Untitled Event"),
          dateLabel: String(payload.date || "TBD"),
          location: String(payload.location || "Remote"),
          venue: String(payload.venue || ""),
          description: String(payload.description || ""),
          tag: String(payload.tag || "Event"),
          isUpcoming: payload.isUpcoming !== undefined ? Boolean(payload.isUpcoming) : true,
          image: payload.image ? String(payload.image) : null,
          rsvpUrl: payload.rsvpUrl ? String(payload.rsvpUrl) : null,
          ctaText: payload.ctaText ? String(payload.ctaText) : null,
          externalLink: payload.externalLink ? String(payload.externalLink) : null,
        },
      });
      return serializeEvent(created);
    }
    case "news": {
      const created = await prisma.newsItem.create({
        data: {
          id: payload.id || undefined,
          title: String(payload.title || "Untitled News"),
          category: String(payload.category || "Press Release"),
          dateLabel: String(payload.date || "2026"),
          location: String(payload.location || "Austin, TX"),
          summary: String(payload.summary || ""),
          image: String(payload.image || "/media/defaults/resource-cover.jpg"),
          url: String(payload.url || "/resources?view=news"),
          isExternal: Boolean(payload.isExternal),
          ...(payload.article ? { article: payload.article } : {}),
        },
      });
      return serializeNews(created);
    }
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateResourceByType(type: ResourceChannelType, id: string, payload: any) {
  switch (type) {
    case "blogs": {
      const existing = await prisma.blogPost.findUnique({ where: { id } });
      if (!existing) return null;
      const updated = await prisma.blogPost.update({
        where: { id },
        data: {
          title: payload.title !== undefined ? String(payload.title) : existing.title,
          shortTitle: payload.title !== undefined ? String(payload.title) : existing.shortTitle,
          slug: payload.slug !== undefined ? String(payload.slug) : existing.slug,
          category: payload.category !== undefined ? String(payload.category) : existing.category,
          dateLabel: payload.date !== undefined ? String(payload.date) : existing.dateLabel,
          readTime: payload.readTime !== undefined ? String(payload.readTime) : existing.readTime,
          authorName: payload.author !== undefined ? String(payload.author) : existing.authorName,
          image: payload.image !== undefined ? String(payload.image) : existing.image,
          summary: payload.summary !== undefined ? String(payload.summary) : existing.summary,
          takeaways: payload.takeaways !== undefined ? payload.takeaways : existing.takeaways ?? [],
          contentParagraphs:
            payload.contentParagraphs !== undefined
              ? payload.contentParagraphs
              : existing.contentParagraphs ?? [],
          featured: payload.featured !== undefined ? Boolean(payload.featured) : existing.featured,
        },
      });
      return serializeBlogItem(updated);
    }
    case "episodes": {
      const existing = await prisma.showEpisode.findUnique({ where: { id } });
      if (!existing) return null;
      const updated = await prisma.showEpisode.update({
        where: { id },
        data: {
          episodeNumber:
            payload.episodeNumber !== undefined
              ? String(payload.episodeNumber)
              : existing.episodeNumber,
          title: payload.title !== undefined ? String(payload.title) : existing.title,
          duration: payload.duration !== undefined ? String(payload.duration) : existing.duration,
          youtubeId: payload.youtubeId !== undefined ? String(payload.youtubeId) : existing.youtubeId,
          embedUrl: payload.embedUrl !== undefined ? String(payload.embedUrl) : existing.embedUrl,
          description:
            payload.description !== undefined ? String(payload.description) : existing.description,
          tag: payload.tag !== undefined ? String(payload.tag) : existing.tag,
          isShort: payload.isShort !== undefined ? Boolean(payload.isShort) : existing.isShort,
          isWebinar: payload.isWebinar !== undefined ? Boolean(payload.isWebinar) : existing.isWebinar,
        },
      });
      return serializeEpisode(updated);
    }
    case "case-studies": {
      const existing = await prisma.caseStudy.findUnique({ where: { id } });
      if (!existing) return null;
      const updated = await prisma.caseStudy.update({
        where: { id },
        data: {
          client: payload.client !== undefined ? String(payload.client) : existing.client,
          title: payload.title !== undefined ? String(payload.title) : existing.title,
          badge: payload.badge !== undefined ? String(payload.badge) : existing.badge,
          subtitle: payload.subtitle !== undefined ? payload.subtitle : existing.subtitle,
          refCode: payload.refCode !== undefined ? payload.refCode : existing.refCode,
          partnerTier: payload.partnerTier !== undefined ? payload.partnerTier : existing.partnerTier,
          beforeState: payload.beforeState !== undefined ? payload.beforeState : existing.beforeState,
          afterState: payload.afterState !== undefined ? payload.afterState : existing.afterState,
          logo: payload.logo !== undefined ? String(payload.logo) : existing.logo,
          situation: payload.situation !== undefined ? String(payload.situation) : existing.situation,
          challenge: payload.challenge !== undefined ? String(payload.challenge) : existing.challenge,
          solution: payload.solution !== undefined ? String(payload.solution) : existing.solution,
          benefits: payload.benefits !== undefined ? String(payload.benefits) : existing.benefits,
          quoteText: payload.quoteText !== undefined ? payload.quoteText : existing.quoteText,
          quoteAuthor: payload.quoteAuthor !== undefined ? payload.quoteAuthor : existing.quoteAuthor,
          quoteRole: payload.quoteRole !== undefined ? payload.quoteRole : existing.quoteRole,
          fullContent: payload.fullContent !== undefined ? payload.fullContent : existing.fullContent,
          results: payload.results !== undefined ? payload.results : existing.results ?? [],
        },
      });
      return serializeCaseStudy(updated);
    }
    case "webinars": {
      const existing = await prisma.webinar.findUnique({ where: { id } });
      if (!existing) return null;
      const updated = await prisma.webinar.update({
        where: { id },
        data: {
          title: payload.title !== undefined ? String(payload.title) : existing.title,
          duration: payload.duration !== undefined ? String(payload.duration) : existing.duration,
          tag: payload.tag !== undefined ? String(payload.tag) : existing.tag,
          speaker: payload.speaker !== undefined ? String(payload.speaker) : existing.speaker,
          role: payload.role !== undefined ? String(payload.role) : existing.role,
          youtubeId: payload.youtubeId !== undefined ? String(payload.youtubeId) : existing.youtubeId,
          embedUrl: payload.embedUrl !== undefined ? String(payload.embedUrl) : existing.embedUrl,
          description:
            payload.description !== undefined ? String(payload.description) : existing.description,
          keyTakeaways:
            payload.keyTakeaways !== undefined
              ? payload.keyTakeaways
              : existing.keyTakeaways ?? [],
        },
      });
      return serializeWebinar(updated);
    }
    case "events": {
      const existing = await prisma.eventItem.findUnique({ where: { id } });
      if (!existing) return null;
      const updated = await prisma.eventItem.update({
        where: { id },
        data: {
          title: payload.title !== undefined ? String(payload.title) : existing.title,
          dateLabel: payload.date !== undefined ? String(payload.date) : existing.dateLabel,
          location: payload.location !== undefined ? String(payload.location) : existing.location,
          venue: payload.venue !== undefined ? String(payload.venue) : existing.venue,
          description:
            payload.description !== undefined ? String(payload.description) : existing.description,
          tag: payload.tag !== undefined ? String(payload.tag) : existing.tag,
          isUpcoming:
            payload.isUpcoming !== undefined ? Boolean(payload.isUpcoming) : existing.isUpcoming,
          image: payload.image !== undefined ? payload.image : existing.image,
          rsvpUrl: payload.rsvpUrl !== undefined ? payload.rsvpUrl : existing.rsvpUrl,
          ctaText: payload.ctaText !== undefined ? payload.ctaText : existing.ctaText,
          externalLink:
            payload.externalLink !== undefined ? payload.externalLink : existing.externalLink,
        },
      });
      return serializeEvent(updated);
    }
    case "news": {
      const existing = await prisma.newsItem.findUnique({ where: { id } });
      if (!existing) return null;
      const updated = await prisma.newsItem.update({
        where: { id },
        data: {
          title: payload.title !== undefined ? String(payload.title) : existing.title,
          category: payload.category !== undefined ? String(payload.category) : existing.category,
          dateLabel: payload.date !== undefined ? String(payload.date) : existing.dateLabel,
          location: payload.location !== undefined ? String(payload.location) : existing.location,
          summary: payload.summary !== undefined ? String(payload.summary) : existing.summary,
          image: payload.image !== undefined ? String(payload.image) : existing.image,
          url: payload.url !== undefined ? String(payload.url) : existing.url,
          isExternal:
            payload.isExternal !== undefined ? Boolean(payload.isExternal) : existing.isExternal,
          ...(payload.article !== undefined
            ? { article: payload.article ?? Prisma.DbNull }
            : {}),
        },
      });
      return serializeNews(updated);
    }
  }
}

export async function deleteResourceByType(type: ResourceChannelType, id: string) {
  switch (type) {
    case "blogs":
      return prisma.blogPost.delete({ where: { id } }).then(() => true).catch(() => false);
    case "episodes":
      return prisma.showEpisode.delete({ where: { id } }).then(() => true).catch(() => false);
    case "case-studies":
      return prisma.caseStudy.delete({ where: { id } }).then(() => true).catch(() => false);
    case "webinars":
      return prisma.webinar.delete({ where: { id } }).then(() => true).catch(() => false);
    case "events":
      return prisma.eventItem.delete({ where: { id } }).then(() => true).catch(() => false);
    case "news":
      return prisma.newsItem.delete({ where: { id } }).then(() => true).catch(() => false);
  }
}
