import { NextResponse } from "next/server";
import { getAdminSession } from "@/server/auth/session";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.sub,
      email: session.email,
      fullName: session.fullName,
      role: session.role,
    },
    mustChangePassword: Boolean(session.mustChangePassword),
  });
}
