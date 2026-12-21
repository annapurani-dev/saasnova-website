import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { MediaCategory } from "@/generated/prisma/enums";
import {
  serializeBlogItem,
  serializeCaseStudy,
  serializeEpisode,
  serializeEvent,
  serializeFullBlogArticle,
  serializeMediaAsset,
  serializeNews,
  serializeSitePage,
  serializeWebinar,
} from "@/server/services/serializers";

export async function getPublishedPageBySlug(slug: string) {
  "use cache";
  cacheTag("pages", `page:${slug}`);
  cacheLife("hours");

  const page = await prisma.sitePage.findFirst({
    where: { slug, status: "published" },
    include: {
      sections: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return page ? serializeSitePage(page) : null;
}

export async function getAllPublishedPages() {
  "use cache";
  cacheTag("pages");
  cacheLife("hours");

  const pages = await prisma.sitePage.findMany({
    where: { status: "published" },
    include: {
      sections: {
        orderBy: { sortOrder: "asc" },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return pages.map(serializeSitePage);
}

export async function getPublishedGlobals() {
  "use cache";
  cacheTag("globals");
  cacheLife("hours");

  const rows = await prisma.globalConfig.findMany();
  const map: Record<string, unknown> = {};
  for (const row of rows) {
    map[row.key] = row.configData;
  }
  return map;
}

export async function getPublishedGlobalByKey<T = unknown>(
  key: string
): Promise<T | null> {
  "use cache";
  cacheTag("globals", `global:${key}`);
  cacheLife("hours");

  const row = await prisma.globalConfig.findUnique({
    where: { key },
  });
  return row ? (row.configData as T) : null;
}

export async function getPublishedResources() {
  "use cache";
  cacheTag("resources");
  cacheLife("hours");

  const [blogs, episodes, caseStudies, webinars, events, news] =
    await Promise.all([
      prisma.blogPost.findMany({
        where: { status: "published" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.showEpisode.findMany({
        where: { status: "published" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.caseStudy.findMany({
        where: { status: "published" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.webinar.findMany({
        where: { status: "published" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.eventItem.findMany({
        where: { status: "published" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.newsItem.findMany({
        where: { status: "published" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
    ]);

  return {
    blogs: blogs.map(serializeBlogItem),
    fullBlogArticles: blogs.map(serializeFullBlogArticle),
    episodes: episodes.map(serializeEpisode),
    caseStudies: caseStudies.map(serializeCaseStudy),
    webinars: webinars.map(serializeWebinar),
    events: events.map(serializeEvent),
    news: news.map(serializeNews),
  };
}

export async function getPublishedMediaAssets(category?: MediaCategory) {
  "use cache";
  cacheTag("media", category ? `media:${category}` : "media:all");
  cacheLife("hours");

  const assets = await prisma.mediaAsset.findMany({
    where: category ? { category } : undefined,
    orderBy: [{ sortOrder: "asc" }, { uploadedAt: "desc" }],
  });

  return assets.map(serializeMediaAsset);
}

export async function getPublishedCareerRoles() {
  "use cache";
  cacheTag("careers");
  cacheLife("hours");

  return prisma.careerRole.findMany({
    where: { status: "published" },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}
