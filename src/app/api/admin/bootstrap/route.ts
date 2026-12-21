import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import {
  serializeAuditLog,
  serializeBlogItem,
  serializeCalendly,
  serializeCareerApplication,
  serializeCareerRole,
  serializeCaseStudy,
  serializeEpisode,
  serializeEvent,
  serializeLead,
  serializeMediaAsset,
  serializeNews,
  serializePartner,
  serializeSitePage,
  serializeSubscriber,
  serializeTicket,
  serializeWebinar,
} from "@/server/services/serializers";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const [
      pages,
      globals,
      mediaAssets,
      calendlyBookings,
      leads,
      tickets,
      subscribers,
      partners,
      careerApplications,
      careerRoles,
      auditLogs,
      blogs,
      episodes,
      caseStudies,
      webinars,
      events,
      news,
    ] = await Promise.all([
      prisma.sitePage.findMany({
        include: { sections: { orderBy: { sortOrder: "asc" } } },
        orderBy: { createdAt: "asc" },
      }),
      prisma.globalConfig.findMany(),
      prisma.mediaAsset.findMany({
        orderBy: [{ sortOrder: "asc" }, { uploadedAt: "desc" }],
      }),
      prisma.calendlyBooking.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.leadInquiry.findMany({ orderBy: { submittedAt: "desc" } }),
      prisma.supportTicket.findMany({ orderBy: { submittedAt: "desc" } }),
      prisma.newsletterSubscriber.findMany({ orderBy: { subscribedAt: "desc" } }),
      prisma.partnerRegistration.findMany({ orderBy: { submittedAt: "desc" } }),
      prisma.careerApplication.findMany({ orderBy: { submittedAt: "desc" } }),
      prisma.careerRole.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
      prisma.blogPost.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.showEpisode.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.caseStudy.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.webinar.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.eventItem.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.newsItem.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
    ]);

    const globalsMap: Record<string, unknown> = {};
    for (const row of globals) {
      globalsMap[row.key] = row.configData;
    }

    return NextResponse.json({
      user: {
        id: auth.session.sub,
        email: auth.session.email,
        fullName: auth.session.fullName,
        role: auth.session.role,
      },
      pages: pages.map(serializeSitePage),
      globals: globalsMap,
      mediaAssets: mediaAssets.map(serializeMediaAsset),
      calendlyBookings: calendlyBookings.map(serializeCalendly),
      leads: leads.map(serializeLead),
      tickets: tickets.map(serializeTicket),
      subscribers: subscribers.map(serializeSubscriber),
      partners: partners.map(serializePartner),
      careerApplications: careerApplications.map(serializeCareerApplication),
      careerRoles: careerRoles.map(serializeCareerRole),
      auditLogs: auditLogs.map(serializeAuditLog),
      resources: {
        blogs: blogs.map(serializeBlogItem),
        episodes: episodes.map(serializeEpisode),
        caseStudies: caseStudies.map(serializeCaseStudy),
        webinars: webinars.map(serializeWebinar),
        events: events.map(serializeEvent),
        news: news.map(serializeNews),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load admin workspace data." },
      { status: 500 }
    );
  }
}
