import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { partnerCreateSchema } from "@/server/validation/schemas";
import { submitToHubSpotForm } from "@/server/services/hubspot";
import { dispatchEnquiryNotification } from "@/server/services/notifications";
import { serializePartner } from "@/server/services/serializers";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = partnerCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid partner submission." },
        { status: 400 }
      );
    }

    const d = parsed.data;

    const partner = await prisma.partnerRegistration.create({
      data: {
        name: `${d.firstName} ${d.lastName}`.trim(),
        email: d.email.toLowerCase(),
        company: d.company,
        cloudEcosystem: d.cloudEcosystem,
        orgType: d.orgType,
        focusArea: d.focusArea,
        jobTitle: d.jobTitle || null,
        division: d.division || null,
        officeLocation: d.officeLocation || null,
        referralSource: d.referralSource || null,
        message: d.message || null,
        consent: d.consent,
        status: "pending",
      },
    });

    const hs = await submitToHubSpotForm({
      formId: process.env.HUBSPOT_PARTNER_FORM_ID,
      fields: [
        { name: "firstname", value: d.firstName },
        { name: "lastname", value: d.lastName },
        { name: "email", value: d.email },
        { name: "company", value: d.company },
        { name: "jobtitle", value: d.jobTitle || "" },
        { name: "message", value: d.message || d.focusArea },
      ],
      pageUri: d.pageUri || "https://www.saasnova.ai/partners",
      pageName: "Partner Portal | SaaSNova",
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
      title: `${updated.company} (${updated.cloudEcosystem})`,
      senderName: updated.name,
      senderEmail: updated.email,
      company: updated.company,
      summary: updated.message || updated.focusArea,
      details: {
        Ecosystem: updated.cloudEcosystem,
        "Org Type": updated.orgType,
        Focus: updated.focusArea,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        partner: serializePartner(updated),
        hubspotSynced: hs.synced,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit partner registration." },
      { status: 500 }
    );
  }
}
