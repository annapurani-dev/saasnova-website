import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/server/auth/session";
import { googleApiErrorMessage } from "@/server/services/googleApiErrors";
import { getSearchConsoleSiteUrl, getSearchReport, isSearchConsoleConfigured } from "@/server/services/searchConsole";
import { parseInsightRange } from "@/types/insights";

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const siteUrl = getSearchConsoleSiteUrl();
  if (!isSearchConsoleConfigured()) {
    return NextResponse.json({ ok: true, configured: false, siteUrl, report: null });
  }

  try {
    const report = await getSearchReport(parseInsightRange(request.nextUrl.searchParams.get("range")));
    return NextResponse.json({ ok: true, configured: true, siteUrl, report });
  } catch (error) {
    return NextResponse.json(
      { ok: false, configured: true, siteUrl, report: null, error: googleApiErrorMessage(error, "search") },
      { status: 502 }
    );
  }
}
