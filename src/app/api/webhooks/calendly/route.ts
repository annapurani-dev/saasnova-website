import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeCalendly } from "@/server/services/serializers";
import { dispatchEnquiryNotification } from "@/server/services/notifications";
import { extractCalendlyTracking } from "@/lib/calendly";

export async function POST(request: Request) {
  try {
    const webhookSecret = process.env.CALENDLY_WEBHOOK_SECRET;
    if (webhookSecret) {
      const headerSig = request.headers.get("x-calendly-secret") || "";
      if (headerSig !== webhookSecret) {
        return NextResponse.json({ error: "Unauthorized webhook" }, { status: 401 });
      }
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
    }

    const payload = (body.payload as Record<string, unknown>) || body;
    const eventType = String(body.event || "invitee.created");

    const inviteeEmail = String(
      payload.email || payload.inviteeEmail || ""
    ).toLowerCase();
    const inviteeName = String(
      payload.name || payload.inviteeName || "Calendly Invitee"
    );

    if (!inviteeEmail) {
      return NextResponse.json(
        { error: "Missing invitee email in Calendly payload" },
        { status: 400 }
      );
    }

    const scheduledObj =
      (payload.scheduled_event as Record<string, unknown>) || {};
    const bookingRef = String(
      payload.bookingRef ||
        payload.uri ||
        `CAL-${new Date().getFullYear()}-${crypto.randomInt(100, 9999)}`
    );

    const status = eventType.includes("canceled") ? "cancelled" : "scheduled";
    const tracking = extractCalendlyTracking({
      ...payload,
      tracking: (payload.tracking as Record<string, unknown>) || body.tracking,
    });

    const sourcePage =
      tracking.sourcePage ||
      String(payload.sourcePage || "/contact");
    const triggerCta =
      tracking.triggerCta ||
      String(payload.triggerCta || "Calendly Booking");

    const booking = await prisma.calendlyBooking.upsert({
      where: { bookingRef },
      update: {
        status,
        scheduledTime: String(
          scheduledObj.start_time || payload.scheduledTime || "TBD"
        ),
        meetingUrl: String(
          (scheduledObj.location as Record<string, unknown>)?.join_url ||
            payload.meetingUrl ||
            "https://calendly.com/jen-saasnova"
        ),
        sourcePage,
        triggerCta,
        notes: tracking.sessionId
          ? `Chatbot session: ${tracking.sessionId}`
          : payload.notes
            ? String(payload.notes)
            : undefined,
      },
      create: {
        bookingRef,
        inviteeName,
        inviteeEmail,
        company: String(payload.company || "Prospective ISV"),
        sessionType: String(
          scheduledObj.name ||
            payload.sessionType ||
            "30-Min Executive GTM Strategy Session"
        ),
        scheduledTime: String(
          scheduledObj.start_time || payload.scheduledTime || "Scheduled via Calendly"
        ),
        duration: String(payload.duration || "30 min"),
        sourcePage,
        triggerCta,
        host: String(payload.host || "Jen Dawson (Founder & CEO)"),
        status,
        meetingUrl: String(
          (scheduledObj.location as Record<string, unknown>)?.join_url ||
            payload.meetingUrl ||
            "https://calendly.com/jen-saasnova"
        ),
        notes: tracking.sessionId
          ? `Chatbot session: ${tracking.sessionId}`
          : payload.notes
            ? String(payload.notes)
            : null,
      },
    });

    if (tracking.sessionId) {
      await prisma.chatSession.updateMany({
        where: { sessionId: tracking.sessionId },
        data: {
          calendlyTriggered: true,
          leadEmail: inviteeEmail,
          leadCaptured: true,
        },
      });
    }

    if (status === "scheduled") {
      void dispatchEnquiryNotification({
        kind: "calendly",
        title: `${booking.sessionType} (${booking.scheduledTime})`,
        senderName: booking.inviteeName,
        senderEmail: booking.inviteeEmail,
        company: booking.company,
        referenceCode: booking.bookingRef,
        summary: `Calendly call booked from ${booking.sourcePage} (${booking.triggerCta}).`,
        details: {
          Reference: booking.bookingRef,
          Slot: booking.scheduledTime,
          Source: booking.sourcePage,
          CTA: booking.triggerCta,
        },
      });
    }

    return NextResponse.json({
      ok: true,
      booking: serializeCalendly(booking),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process Calendly webhook." },
      { status: 500 }
    );
  }
}
