import { NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/session";
import {
  createResourceByType,
  listResourcesByType,
  type ResourceChannelType,
  VALID_RESOURCE_TYPES,
} from "@/server/services/resourcesCrud";
import { recordAuditLog } from "@/server/services/audit";
import { invalidateCacheTags } from "@/server/services/revalidate";

export async function GET(
  _request: Request,
  context: { params: Promise<{ type: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const { type } = await context.params;
  if (!VALID_RESOURCE_TYPES.has(type as ResourceChannelType)) {
    return NextResponse.json({ error: "Invalid resource channel type" }, { status: 400 });
  }

  const items = await listResourcesByType(type as ResourceChannelType);
  return NextResponse.json({ items });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ type: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { type } = await context.params;
    if (!VALID_RESOURCE_TYPES.has(type as ResourceChannelType)) {
      return NextResponse.json({ error: "Invalid resource channel type" }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const item = await createResourceByType(type as ResourceChannelType, body);

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "CONTENT_UPDATE",
      entityType: "Page Content",
      targetEntity: `/resources (${type})`,
      changeSummary: `Created new ${type} item`,
      request,
    }).catch(() => {});

    invalidateCacheTags(["resources"], ["/resources"]);

    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create resource item." },
      { status: 500 }
    );
  }
}
