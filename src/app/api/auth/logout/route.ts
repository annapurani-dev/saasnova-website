import { NextResponse } from "next/server";
import { clearSessionCookie, getAdminSession } from "@/server/auth/session";
import { recordAuditLog } from "@/server/services/audit";

export async function POST(request: Request) {
  const session = await getAdminSession().catch(() => null);

  if (session) {
    await recordAuditLog({
      operatorEmail: session.email,
      operatorRole: session.role,
      actionType: "AUTH_LOGOUT",
      entityType: "Authentication",
      targetEntity: "Admin Console Gateway",
      changeSummary: "Operator signed out and terminated session cookie",
      status: "success",
      request,
    }).catch(() => {});
  }

  const response = NextResponse.json({ ok: true });
  return clearSessionCookie(response);
}
