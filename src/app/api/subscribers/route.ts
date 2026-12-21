import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { subscriberCreateSchema } from "@/server/validation/schemas";
import { submitToHubSpotForm } from "@/server/services/hubspot";
import { serializeSubscriber } from "@/server/services/serializers";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = subscriberCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please enter a valid email." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const sourcePage = parsed.data.sourcePage || "Footer";

    const subscriber = await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: {
        status: "active",
        sourcePage,
      },
      create: {
        email,
        sourcePage,
        status: "active",
      },
    });

    const hs = await submitToHubSpotForm({
      formId: process.env.HUBSPOT_NEWSLETTER_FORM_ID,
      fields: [{ name: "email", value: email }],
      pageUri: parsed.data.pageUri || "https://www.saasnova.ai/",
      pageName: `The Nova Brief (${sourcePage}) | SaaSNova`,
    });

    const updated = await prisma.newsletterSubscriber.update({
      where: { id: subscriber.id },
      data: {
        hubspotSynced: hs.synced,
        hubspotSyncedAt: hs.synced ? new Date() : subscriber.hubspotSyncedAt,
        hubspotError: hs.error,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        subscriber: serializeSubscriber(updated),
        hubspotSynced: hs.synced,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to subscribe right now." },
      { status: 500 }
    );
  }
}
