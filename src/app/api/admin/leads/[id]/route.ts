import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { leadUpdateSchema } from "@/server/validation/schemas";
import { serializeLead } from "@/server/services/serializers";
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
    const parsed = leadUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid lead update." },
        { status: 400 }
      );
    }

    const existing = await prisma.leadInquiry.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const updated = await prisma.leadInquiry.update({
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
      targetEntity: `${existing.company} (${existing.email})`,
      changeSummary: `Updated lead status to '${updated.status}'`,
      previousValue: `Status: ${existing.status}`,
      newValue: `Status: ${updated.status}`,
      request,
    }).catch(() => {});

    return NextResponse.json({ lead: serializeLead(updated) });
  } catch {
    return NextResponse.json(
      { error: "Unable to update lead." },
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
    const existing = await prisma.leadInquiry.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    await prisma.leadInquiry.delete({ where: { id } });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "LEAD_STATUS",
      entityType: "Lead Management",
      targetEntity: `${existing.company} (${existing.email})`,
      changeSummary: `Deleted lead ${existing.refCode}`,
      request,
    }).catch(() => {});

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete lead." },
      { status: 500 }
    );
  }
}
