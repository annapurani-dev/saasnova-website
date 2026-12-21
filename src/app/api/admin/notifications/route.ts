import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { getAlertChannelConfigStatus } from "@/server/services/notifications";
import {
  serializeCalendly,
  serializeCareerApplication,
  serializeLead,
  serializePartner,
  serializeSubscriber,
  serializeTicket,
} from "@/server/services/serializers";

const SEEN_NOTIFICATIONS_KEY = "admin_seen_notifications";
const MAX_STORED_SEEN_IDS = 500;

const markSeenSchema = z.object({
  markSeenIds: z.array(z.string().min(1)).max(500),
});

function extractSeenIds(configData: unknown): string[] {
  if (!configData || typeof configData !== "object") return [];
  const raw = (configData as { seenIds?: unknown }).seenIds;
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is string => typeof v === "string");
}

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const [
      calendlyBookings,
      leads,
      tickets,
      subscribers,
      partners,
      careerApplications,
      seenConfig,
    ] = await Promise.all([
      prisma.calendlyBooking.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.leadInquiry.findMany({ orderBy: { submittedAt: "desc" } }),
      prisma.supportTicket.findMany({ orderBy: { submittedAt: "desc" } }),
      prisma.newsletterSubscriber.findMany({ orderBy: { subscribedAt: "desc" } }),
      prisma.partnerRegistration.findMany({ orderBy: { submittedAt: "desc" } }),
      prisma.careerApplication.findMany({ orderBy: { submittedAt: "desc" } }),
      prisma.globalConfig.findUnique({ where: { key: SEEN_NOTIFICATIONS_KEY } }),
    ]);

    return NextResponse.json({
      calendlyBookings: calendlyBookings.map(serializeCalendly),
      leads: leads.map(serializeLead),
      tickets: tickets.map(serializeTicket),
      subscribers: subscribers.map(serializeSubscriber),
      partners: partners.map(serializePartner),
      careerApplications: careerApplications.map(serializeCareerApplication),
      seenNotificationIds: extractSeenIds(seenConfig?.configData),
      alertChannelStatus: getAlertChannelConfigStatus(),
      syncedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to refresh inbox notifications." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json().catch(() => null);
    const parsed = markSeenSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid notification acknowledgement payload." },
        { status: 400 }
      );
    }

    const existing = await prisma.globalConfig.findUnique({
      where: { key: SEEN_NOTIFICATIONS_KEY },
    });
    const prevIds = extractSeenIds(existing?.configData);
    const merged = Array.from(
      new Set([...parsed.data.markSeenIds, ...prevIds])
    ).slice(0, MAX_STORED_SEEN_IDS);

    await prisma.globalConfig.upsert({
      where: { key: SEEN_NOTIFICATIONS_KEY },
      create: {
        key: SEEN_NOTIFICATIONS_KEY,
        configData: { seenIds: merged } as Prisma.InputJsonValue,
        updatedBy: auth.session.email,
      },
      update: {
        configData: { seenIds: merged } as Prisma.InputJsonValue,
        updatedBy: auth.session.email,
      },
    });

    return NextResponse.json({ seenNotificationIds: merged });
  } catch {
    return NextResponse.json(
      { error: "Unable to update seen notifications." },
      { status: 500 }
    );
  }
}
