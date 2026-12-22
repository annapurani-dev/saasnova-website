import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/server/auth/session";
import { getConversionsReport } from "@/server/services/websiteConversions";
import { parseInsightRange } from "@/types/insights";

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const report = await getConversionsReport(parseInsightRange(request.nextUrl.searchParams.get("range")));
    return NextResponse.json({ ok: true, report });
  } catch (error) {
    console.error("[insights/conversions]", error);
    return NextResponse.json({ ok: false, report: null, error: "Unable to load lead activity." }, { status: 500 });
  }
}
