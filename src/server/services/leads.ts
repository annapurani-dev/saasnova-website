import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { submitToHubSpotForm } from "@/server/services/hubspot";
import type { z } from "zod";
import type { leadCreateSchema } from "@/server/validation/schemas";

type LeadInput = z.infer<typeof leadCreateSchema>;

export async function createLeadInquiry(data: LeadInput) {
  const year = new Date().getFullYear();
  const refCode = `SN-LEAD-${year}-${crypto.randomInt(1000, 9999)}`;
  const isPartnership = data.inquiryType === "partnership";

  if (isPartnership) {
    const partner = await prisma.partnerRegistration.create({
      data: {
        name: `${data.firstName} ${data.lastName}`.trim(),
        email: data.email.toLowerCase(),
        company: data.company || "Unknown",
        cloudEcosystem: data.partnerEcosystem || data.targetCloud || "AWS",
        orgType: data.partnerOrgType || "ISV",
        focusArea: data.partnerFocus || "General",
        jobTitle: data.jobTitle || null,
        division: data.division || null,
        officeLocation: data.officeLocation || null,
        message: data.message,
        consent: true,
        status: "pending",
      },
    });

    const hs = await submitToHubSpotForm({
      formId:
        process.env.HUBSPOT_PARTNER_FORM_ID ||
        process.env.HUBSPOT_CONTACT_FORM_ID ||
        "",
      fields: [
        { name: "firstname", value: data.firstName },
        { name: "lastname", value: data.lastName },
        { name: "email", value: data.email },
        { name: "company", value: data.company || "" },
        { name: "message", value: data.message },
      ],
      pageUri: data.pageUri || "https://www.saasnova.ai/contact",
      pageName: "Partnership Inquiry | SaaSNova",
    });

    await prisma.partnerRegistration.update({
      where: { id: partner.id },
      data: {
        hubspotSynced: hs.synced,
        hubspotSyncedAt: hs.synced ? new Date() : null,
        hubspotError: hs.error,
      },
    });

    return {
      kind: "partnership" as const,
      refCode: partner.id,
      hubspotSynced: hs.synced,
    };
  }

  const lead = await prisma.leadInquiry.create({
    data: {
      refCode,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email.toLowerCase(),
      company: data.company || "Unknown",
      targetCloud: data.targetCloud,
      marketplaceStatus: data.marketplaceStatus,
      serviceInterest: data.serviceInterest,
      message: data.message,
      status: "new",
      notes: data.pageUri ? `Source page: ${data.pageUri}` : null,
    },
  });

  const hs = await submitToHubSpotForm({
    formId: process.env.HUBSPOT_CONTACT_FORM_ID || "",
    fields: [
      { name: "firstname", value: data.firstName },
      { name: "lastname", value: data.lastName },
      { name: "email", value: data.email },
      { name: "company", value: data.company || "" },
      { name: "message", value: data.message },
    ],
    pageUri: data.pageUri || "https://www.saasnova.ai/contact",
    pageName: "Contact | SaaSNova",
  });

  await prisma.leadInquiry.update({
    where: { id: lead.id },
    data: {
      hubspotSynced: hs.synced,
      hubspotSyncedAt: hs.synced ? new Date() : null,
      hubspotError: hs.error,
    },
  });

  return {
    kind: "lead" as const,
    refCode: lead.refCode,
    hubspotSynced: hs.synced,
  };
}
