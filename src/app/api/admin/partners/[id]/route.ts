import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { partnerUpdateSchema } from "@/server/validation/schemas";
import { serializePartner } from "@/server/services/serializers";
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
    const parsed = partnerUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid partner update." },
        { status: 400 }
      );
    }

    const existing = await prisma.partnerRegistration.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Partner not found" }, { status: 404 });
    }

    const updated = await prisma.partnerRegistration.update({
      where: { id },
      data: {
        status: parsed.data.status ?? existing.status,
      },
    });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "LEAD_STATUS",
      entityType: "Lead Management",
      targetEntity: `${existing.company} (${existing.name})`,
      changeSummary: `Updated partner enquiry status to '${updated.status}'`,
      previousValue: `Status: ${existing.status}`,
      newValue: `Status: ${updated.status}`,
      request,
    }).catch(() => {});

    return NextResponse.json({ partner: serializePartner(updated) });
  } catch {
    return NextResponse.json(
      { error: "Unable to update partner registration." },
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
    const existing = await prisma.partnerRegistration.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Partner not found" }, { status: 404 });
    }

    await prisma.partnerRegistration.delete({ where: { id } });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "LEAD_STATUS",
      entityType: "Lead Management",
      targetEntity: `${existing.company} (${existing.name})`,
      changeSummary: `Deleted partner registration for ${existing.company}`,
      request,
    }).catch(() => {});

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete partner registration." },
      { status: 500 }
    );
  }
}
