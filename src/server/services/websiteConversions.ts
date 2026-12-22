import { prisma } from "@/lib/prisma";
import type { BreakdownRow, ConversionsReport, InsightRangeDays } from "@/types/insights";

const DAY_MS = 86_400_000;

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function normalizePage(raw: string | null | undefined): string {
  if (!raw) return "(unknown)";
  try {
    const path = raw.startsWith("http") ? new URL(raw).pathname : raw.split(/[?#]/)[0];
    return path || "/";
  } catch {
    return raw;
  }
}

function tally(values: (string | null | undefined)[], limit: number, normalize = (v: string) => v): BreakdownRow[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    const label = value?.trim() ? normalize(value.trim()) : "(not set)";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export async function getConversionsReport(rangeDays: InsightRangeDays): Promise<ConversionsReport> {
  const today = startOfUtcDay(new Date());
  const start = new Date(today.getTime() - (rangeDays - 1) * DAY_MS);
  const prevStart = new Date(start.getTime() - rangeDays * DAY_MS);
  const inRange = { gte: start };
  const inPrev = { gte: prevStart, lt: start };

  const [
    leads,
    prevLeads,
    bookings,
    prevBookings,
    chatLeads,
    prevChatLeads,
    chats,
    prevChats,
    partners,
    prevPartners,
    subscribers,
    prevSubscribers,
    tickets,
    prevTickets,
    applications,
    prevApplications,
  ] = await Promise.all([
    prisma.leadInquiry.findMany({
      where: { submittedAt: inRange },
      select: { submittedAt: true, serviceInterest: true, targetCloud: true },
    }),
    prisma.leadInquiry.count({ where: { submittedAt: inPrev } }),
    prisma.calendlyBooking.findMany({
      where: { createdAt: inRange, status: { not: "cancelled" } },
      select: { createdAt: true, sourcePage: true },
    }),
    prisma.calendlyBooking.count({ where: { createdAt: inPrev, status: { not: "cancelled" } } }),
    prisma.chatSession.findMany({
      where: { startedAt: inRange, leadCaptured: true },
      select: { startedAt: true, pageUri: true },
    }),
    prisma.chatSession.count({ where: { startedAt: inPrev, leadCaptured: true } }),
    prisma.chatSession.count({ where: { startedAt: inRange, messageCount: { gt: 0 } } }),
    prisma.chatSession.count({ where: { startedAt: inPrev, messageCount: { gt: 0 } } }),
    prisma.partnerRegistration.findMany({ where: { submittedAt: inRange }, select: { submittedAt: true } }),
    prisma.partnerRegistration.count({ where: { submittedAt: inPrev } }),
    prisma.newsletterSubscriber.findMany({
      where: { subscribedAt: inRange, status: "active" },
      select: { sourcePage: true },
    }),
    prisma.newsletterSubscriber.count({ where: { subscribedAt: inPrev, status: "active" } }),
    prisma.supportTicket.count({ where: { submittedAt: inRange } }),
    prisma.supportTicket.count({ where: { submittedAt: inPrev } }),
    prisma.careerApplication.count({ where: { submittedAt: inRange } }),
    prisma.careerApplication.count({ where: { submittedAt: inPrev } }),
  ]);

  const daily = Array.from({ length: rangeDays }, (_, i) => ({
    date: dayKey(new Date(start.getTime() + i * DAY_MS)),
    enquiries: 0,
    bookings: 0,
  }));
  const byDay = new Map(daily.map((d) => [d.date, d]));
  const bump = (date: Date, field: "enquiries" | "bookings") => {
    const entry = byDay.get(dayKey(date));
    if (entry) entry[field] += 1;
  };
  leads.forEach((l) => bump(l.submittedAt, "enquiries"));
  chatLeads.forEach((c) => bump(c.startedAt, "enquiries"));
  partners.forEach((p) => bump(p.submittedAt, "enquiries"));
  bookings.forEach((b) => {
    bump(b.createdAt, "enquiries");
    bump(b.createdAt, "bookings");
  });

  const totalEnquiries = leads.length + bookings.length + chatLeads.length + partners.length;
  const previousEnquiries = prevLeads + prevBookings + prevChatLeads + prevPartners;

  return {
    rangeDays,
    generatedAt: new Date().toISOString(),
    totalEnquiries,
    previousEnquiries,
    bookedCalls: bookings.length,
    activity: [
      { key: "leads", label: "Service enquiries", current: leads.length, previous: prevLeads },
      { key: "bookings", label: "Booked calls", current: bookings.length, previous: prevBookings },
      { key: "chat-leads", label: "Chatbot leads", current: chatLeads.length, previous: prevChatLeads },
      { key: "partners", label: "Partner sign-ups", current: partners.length, previous: prevPartners },
      { key: "chats", label: "Chatbot conversations", current: chats, previous: prevChats },
      { key: "subscribers", label: "New subscribers", current: subscribers.length, previous: prevSubscribers },
      { key: "support", label: "Support tickets", current: tickets, previous: prevTickets },
      { key: "careers", label: "Job applications", current: applications, previous: prevApplications },
    ],
    daily,
    sourcePages: tally(
      [...bookings.map((b) => b.sourcePage), ...chatLeads.map((c) => c.pageUri), ...subscribers.map((s) => s.sourcePage)],
      6,
      normalizePage
    ),
    serviceInterest: tally(leads.map((l) => l.serviceInterest), 6),
    targetClouds: tally(leads.map((l) => l.targetCloud), 5),
  };
}
