import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { calendlyUpdateSchema } from "@/server/validation/schemas";
import { serializeCalendly } from "@/server/services/serializers";
import { recordAuditLog } from "@/server/services/audit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = calendlyUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking update." },
        { status: 400 }
      );
    }

    const existing = await prisma.calendlyBooking.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const updated = await prisma.calendlyBooking.update({
      where: { id },
      data: {
        status: parsed.data.status ?? existing.status,
        notes: parsed.data.notes !== undefined ? parsed.data.notes : existing.notes,
      },
    });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "LEAD_STATUS",
      entityType: "Lead Management",
      targetEntity: `${existing.company} (${existing.inviteeName})`,
      changeSummary: `Changed Calendly call status to '${updated.status}'`,
      previousValue: `Status: ${existing.status}`,
      newValue: `Status: ${updated.status}`,
      request,
    }).catch(() => {});

    return NextResponse.json({ booking: serializeCalendly(updated) });
  } catch {
    return NextResponse.json(
      { error: "Unable to update Calendly booking." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.calendlyBooking.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    await prisma.calendlyBooking.delete({ where: { id } });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "LEAD_STATUS",
      entityType: "Lead Management",
      targetEntity: `${existing.company} (${existing.inviteeName})`,
      changeSummary: `Deleted Calendly booking (${existing.bookingRef})`,
      request,
    }).catch(() => {});

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete Calendly booking." },
      { status: 500 }
    );
  }
}
