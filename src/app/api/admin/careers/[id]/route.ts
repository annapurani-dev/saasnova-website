import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { careerApplicationUpdateSchema } from "@/server/validation/schemas";
import { serializeCareerApplication } from "@/server/services/serializers";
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
    const parsed = careerApplicationUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid application update." },
        { status: 400 }
      );
    }

    const existing = await prisma.careerApplication.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const updated = await prisma.careerApplication.update({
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
      targetEntity: `${existing.firstName} ${existing.lastName} (${existing.roleTitle})`,
      changeSummary: `Updated candidate application status to '${updated.status}'`,
      request,
    }).catch(() => {});

    return NextResponse.json({ application: serializeCareerApplication(updated) });
  } catch {
    return NextResponse.json(
      { error: "Unable to update application." },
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
    const existing = await prisma.careerApplication.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    await prisma.careerApplication.delete({ where: { id } });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "LEAD_STATUS",
      entityType: "Lead Management",
      targetEntity: `${existing.firstName} ${existing.lastName} (${existing.roleTitle})`,
      changeSummary: `Deleted candidate application for ${existing.roleTitle}`,
      request,
    }).catch(() => {});

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete application." },
      { status: 500 }
    );
  }
}
