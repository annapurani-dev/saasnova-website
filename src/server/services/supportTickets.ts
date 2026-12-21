import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { submitToHubSpotForm } from "@/server/services/hubspot";
import { dispatchEnquiryNotification } from "@/server/services/notifications";
import type { z } from "zod";
import type { supportCreateSchema } from "@/server/validation/schemas";

type SupportInput = z.infer<typeof supportCreateSchema>;

export async function createSupportTicket(data: SupportInput) {
  const ticketNumber = `TICK-${crypto.randomInt(1000, 99999)}`;

  const ticket = await prisma.supportTicket.create({
    data: {
      ticketNumber,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email.toLowerCase(),
      company: data.company,
      category: data.category,
      priority: data.priority,
      message: data.message,
      status: "open",
    },
  });

  const hs = await submitToHubSpotForm({
    formId:
      process.env.HUBSPOT_SUPPORT_FORM_ID ||
      "d88c0d3b-b8fc-4f69-887b-abf0a72e4d0d",
    fields: [
      { name: "firstname", value: data.firstName },
      { name: "lastname", value: data.lastName },
      { name: "email", value: data.email },
      { name: "company", value: data.company },
      { name: "category", value: data.category },
      { name: "issue_description", value: data.message },
    ],
    pageUri: data.pageUri || "https://www.saasnova.ai/support",
    pageName: "Customer Support | SaaSNova",
  });

  const updated = await prisma.supportTicket.update({
    where: { id: ticket.id },
    data: {
      hubspotSynced: hs.synced,
      hubspotSyncedAt: hs.synced ? new Date() : null,
      hubspotError: hs.error,
    },
  });

  void dispatchEnquiryNotification({
    kind: "support",
    title: `${updated.ticketNumber} · ${updated.category}`,
    senderName: `${updated.firstName} ${updated.lastName}`.trim(),
    senderEmail: updated.email,
    company: updated.company,
    referenceCode: updated.ticketNumber,
    summary: updated.message,
    details: {
      Ticket: updated.ticketNumber,
      Category: updated.category,
      Priority: updated.priority.toUpperCase(),
    },
  });

  return updated;
}
