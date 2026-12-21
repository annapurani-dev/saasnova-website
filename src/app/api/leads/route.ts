import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { leadCreateSchema } from "@/server/validation/schemas";
import { submitToHubSpotForm } from "@/server/services/hubspot";
import { dispatchEnquiryNotification } from "@/server/services/notifications";
import { serializeLead, serializePartner } from "@/server/services/serializers";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = leadCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid submission fields." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const pageUri = data.pageUri || "https://www.saasnova.ai/contact";

    // Handle Partnership Inquiry mode from /contact?type=partnership
    if (data.inquiryType === "partnership") {
      const partner = await prisma.partnerRegistration.create({
        data: {
          name: `${data.firstName} ${data.lastName}`.trim(),
          email: data.email.toLowerCase(),
          company: data.company || data.partnerEcosystem || "Partner Organization",
          cloudEcosystem: data.partnerEcosystem || data.targetCloud || "Multi-Cloud",
          orgType: data.partnerOrgType || "Hyperscaler Partner",
          focusArea: data.partnerFocus || "Co-Sell Enablement",
          jobTitle: data.jobTitle || null,
          division: data.division || null,
          officeLocation: data.officeLocation || null,
          message: data.message,
          consent: true,
          status: "pending",
        },
      });

      const hs = await submitToHubSpotForm({
        formId: process.env.HUBSPOT_PARTNER_FORM_ID || process.env.HUBSPOT_CONTACT_FORM_ID,
        fields: [
          { name: "firstname", value: data.firstName },
          { name: "lastname", value: data.lastName },
          { name: "email", value: data.email },
          { name: "company", value: partner.company },
          { name: "jobtitle", value: data.jobTitle || "" },
          { name: "message", value: data.message },
        ],
        pageUri,
        pageName: "Partner Inquiry | SaaSNova",
      });

      const updated = await prisma.partnerRegistration.update({
        where: { id: partner.id },
        data: {
          hubspotSynced: hs.synced,
          hubspotSyncedAt: hs.synced ? new Date() : null,
          hubspotError: hs.error,
        },
      });

      void dispatchEnquiryNotification({
        kind: "partner",
        title: `${partner.company} (${partner.cloudEcosystem})`,
        senderName: partner.name,
        senderEmail: partner.email,
        company: partner.company,
        summary: data.message,
        details: {
          Ecosystem: partner.cloudEcosystem,
          "Org Type": partner.orgType,
          Focus: partner.focusArea,
          Source: pageUri,
        },
      });

      return NextResponse.json(
        {
          ok: true,
          type: "partnership",
          partner: serializePartner(updated),
          hubspotSynced: hs.synced,
        },
        { status: 201 }
      );
    }

    const refCode = `SN-LEAD-${new Date().getFullYear()}-${crypto.randomInt(100, 9999)}`;

    const lead = await prisma.leadInquiry.create({
      data: {
        refCode,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email.toLowerCase(),
        company: data.company || "Independent ISV",
        targetCloud: data.targetCloud || "AWS",
        marketplaceStatus: data.marketplaceStatus || "Not Yet Listed",
        serviceInterest: data.serviceInterest || "General Strategy",
        message: data.message,
        status: "new",
      },
    });

    const hs = await submitToHubSpotForm({
      formId: process.env.HUBSPOT_CONTACT_FORM_ID,
      fields: [
        { name: "firstname", value: data.firstName },
        { name: "lastname", value: data.lastName },
        { name: "email", value: data.email },
        { name: "company", value: lead.company },
        { name: "target_cloud", value: lead.targetCloud },
        { name: "marketplace_status", value: lead.marketplaceStatus },
        { name: "service_interest", value: lead.serviceInterest },
        { name: "message", value: data.message },
      ],
      pageUri,
      pageName: "Contact | SaaSNova",
    });

    const updated = await prisma.leadInquiry.update({
      where: { id: lead.id },
      data: {
        hubspotSynced: hs.synced,
        hubspotSyncedAt: hs.synced ? new Date() : null,
        hubspotError: hs.error,
      },
    });

    void dispatchEnquiryNotification({
      kind: "lead",
      title: `${lead.serviceInterest} (${lead.targetCloud})`,
      senderName: `${lead.firstName} ${lead.lastName}`.trim(),
      senderEmail: lead.email,
      company: lead.company,
      referenceCode: lead.refCode,
      summary: lead.message,
      details: {
        "Ref Code": lead.refCode,
        "Target Cloud": lead.targetCloud,
        "Marketplace Status": lead.marketplaceStatus,
        Interest: lead.serviceInterest,
        Source: pageUri,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        type: "lead",
        lead: serializeLead(updated),
        hubspotSynced: hs.synced,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit inquiry right now." },
      { status: 500 }
    );
  }
}
