import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { serializeAuditLog } from "@/server/services/serializers";

export async function GET(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const limitParam = Number(searchParams.get("limit") || "200");
  const take = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 500) : 200;

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take,
  });

  return NextResponse.json({
    logs: logs.map(serializeAuditLog),
  });
}
