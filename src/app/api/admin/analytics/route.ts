import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/server/auth/session";
import { getGoogleAnalyticsStatus, getTrafficReport } from "@/server/services/googleAnalytics";
import { googleApiErrorMessage } from "@/server/services/googleApiErrors";
import { parseInsightRange } from "@/types/insights";

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const status = getGoogleAnalyticsStatus();
  if (!status.reportingConfigured) {
    return NextResponse.json({ ok: true, status, report: null });
  }

  try {
    const report = await getTrafficReport(parseInsightRange(request.nextUrl.searchParams.get("range")));
    return NextResponse.json({ ok: true, status, report });
  } catch (error) {
    return NextResponse.json(
      { ok: false, status, report: null, error: googleApiErrorMessage(error, "analytics") },
      { status: 502 }
    );
  }
}
