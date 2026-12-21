import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { subscriberUpdateSchema } from "@/server/validation/schemas";
import { serializeSubscriber } from "@/server/services/serializers";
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
    const parsed = subscriberUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid subscriber update." },
        { status: 400 }
      );
    }

    const existing = await prisma.newsletterSubscriber.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Subscriber not found" }, { status: 404 });
    }

    const updated = await prisma.newsletterSubscriber.update({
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
      targetEntity: existing.email,
      changeSummary: `Updated subscriber status to '${updated.status}'`,
      request,
    }).catch(() => {});

    return NextResponse.json({ subscriber: serializeSubscriber(updated) });
  } catch {
    return NextResponse.json(
      { error: "Unable to update subscriber." },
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
    const existing = await prisma.newsletterSubscriber.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Subscriber not found" }, { status: 404 });
    }

    await prisma.newsletterSubscriber.delete({ where: { id } });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "LEAD_STATUS",
      entityType: "Lead Management",
      targetEntity: existing.email,
      changeSummary: `Removed subscriber '${existing.email}'`,
      request,
    }).catch(() => {});

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete subscriber." },
      { status: 500 }
    );
  }
}
