import { NextResponse } from "next/server";
import { supportCreateSchema } from "@/server/validation/schemas";
import { serializeTicket } from "@/server/services/serializers";
import { createSupportTicket } from "@/server/services/supportTickets";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = supportCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid support ticket fields." },
        { status: 400 }
      );
    }

    const updated = await createSupportTicket(parsed.data);

    return NextResponse.json(
      {
        ok: true,
        ticket: serializeTicket(updated),
        hubspotSynced: updated.hubspotSynced,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit support ticket right now." },
      { status: 500 }
    );
  }
}
