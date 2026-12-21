import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { ticketUpdateSchema } from "@/server/validation/schemas";
import { serializeTicket } from "@/server/services/serializers";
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
    const parsed = ticketUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid ticket update." },
        { status: 400 }
      );
    }

    const existing = await prisma.supportTicket.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const updated = await prisma.supportTicket.update({
      where: { id },
      data: {
        status: parsed.data.status ?? existing.status,
        priority: parsed.data.priority ?? existing.priority,
        assignedTo:
          parsed.data.assignedTo !== undefined
            ? parsed.data.assignedTo
            : existing.assignedTo,
      },
    });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "LEAD_STATUS",
      entityType: "Lead Management",
      targetEntity: `${existing.ticketNumber} (${existing.company})`,
      changeSummary: `Updated support ticket status to '${updated.status}'`,
      previousValue: `Status: ${existing.status}`,
      newValue: `Status: ${updated.status}`,
      request,
    }).catch(() => {});

    return NextResponse.json({ ticket: serializeTicket(updated) });
  } catch {
    return NextResponse.json(
      { error: "Unable to update support ticket." },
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
    const existing = await prisma.supportTicket.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    await prisma.supportTicket.delete({ where: { id } });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "LEAD_STATUS",
      entityType: "Lead Management",
      targetEntity: `${existing.ticketNumber} (${existing.company})`,
      changeSummary: `Deleted support ticket ${existing.ticketNumber}`,
      request,
    }).catch(() => {});

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete support ticket." },
      { status: 500 }
    );
  }
}
