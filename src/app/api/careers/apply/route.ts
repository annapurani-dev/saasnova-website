import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { submitToHubSpotForm } from "@/server/services/hubspot";
import { careerForm } from "@/server/services/hubspotForms";
import { dispatchEnquiryNotification } from "@/server/services/notifications";
import { careerApplySchema } from "@/server/validation/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = careerApplySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid career application." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const role = await prisma.careerRole.findFirst({
      where: d.roleId
        ? { OR: [{ id: d.roleId }, { slug: d.roleId }] }
        : { applyOption: d.roleTitle },
      select: { id: true, code: true },
    });

    const application = await prisma.careerApplication.create({
      data: {
        roleId: role?.id ?? null,
        roleTitle: d.roleTitle,
        firstName: d.firstName,
        lastName: d.lastName,
        email: d.email.toLowerCase(),
        linkedinUrl: d.linkedinUrl,
        location: d.location || null,
        whyRole: d.whyRole || null,
        background: d.background || null,
        status: "new",
      },
    });

    const hs = await submitToHubSpotForm({
      ...careerForm({ ...d, roleCode: role?.code ?? null }),
      pageUri: "https://www.saasnova.ai/careers",
      pageName: "Careers | SaaSNova",
    });
    if (!hs.synced) console.warn(`Career application ${application.id} not sent to HubSpot:`, hs.error);

    void dispatchEnquiryNotification({
      kind: "career",
      title: `Role: ${application.roleTitle}`,
      senderName: `${application.firstName} ${application.lastName}`.trim(),
      senderEmail: application.email,
      summary:
        application.whyRole ||
        application.background ||
        `LinkedIn: ${application.linkedinUrl}`,
      details: {
        Role: application.roleTitle,
        Location: application.location || "Unspecified",
        LinkedIn: application.linkedinUrl,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        application: {
          id: application.id,
          roleTitle: application.roleTitle,
          submittedAt: application.submittedAt,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit career application." },
      { status: 500 }
    );
  }
}
