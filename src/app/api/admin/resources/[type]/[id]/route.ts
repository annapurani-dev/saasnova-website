import { NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/session";
import {
  deleteResourceByType,
  type ResourceChannelType,
  updateResourceByType,
  VALID_RESOURCE_TYPES,
} from "@/server/services/resourcesCrud";
import { recordAuditLog } from "@/server/services/audit";
import { invalidateCacheTags } from "@/server/services/revalidate";

export async function PUT(
  request: Request,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { type, id } = await context.params;
    if (!VALID_RESOURCE_TYPES.has(type as ResourceChannelType)) {
      return NextResponse.json({ error: "Invalid resource channel type" }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const updated = await updateResourceByType(type as ResourceChannelType, id, body);
    if (!updated) {
      return NextResponse.json({ error: "Resource item not found" }, { status: 404 });
    }

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "CONTENT_UPDATE",
      entityType: "Page Content",
      targetEntity: `/resources (${type}/${id})`,
      changeSummary: `Updated ${type} item '${id}'`,
      request,
    }).catch(() => {});

    invalidateCacheTags(["resources"], ["/resources"]);

    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json(
      { error: "Unable to update resource item." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { type, id } = await context.params;
    if (!VALID_RESOURCE_TYPES.has(type as ResourceChannelType)) {
      return NextResponse.json({ error: "Invalid resource channel type" }, { status: 400 });
    }

    const deleted = await deleteResourceByType(type as ResourceChannelType, id);
    if (!deleted) {
      return NextResponse.json({ error: "Resource item not found" }, { status: 404 });
    }

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "CONTENT_UPDATE",
      entityType: "Page Content",
      targetEntity: `/resources (${type}/${id})`,
      changeSummary: `Deleted ${type} item '${id}'`,
      request,
    }).catch(() => {});

    invalidateCacheTags(["resources"], ["/resources"]);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete resource item." },
      { status: 500 }
    );
  }
}
