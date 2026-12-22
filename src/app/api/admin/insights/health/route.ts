import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/server/auth/session";
import { getSiteHealthState, startSiteHealthCheck } from "@/server/services/siteHealth";

function snapshot() {
  const { running, report, error } = getSiteHealthState();
  return { ok: !error, running, report, error: error ?? undefined };
}

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;
  return NextResponse.json(snapshot());
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;
  startSiteHealthCheck(request.nextUrl.origin);
  return NextResponse.json(snapshot());
}
