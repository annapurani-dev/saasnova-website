import { NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/session";
import { listChatSessions } from "@/server/services/chatbot";
import { computeChatAnalytics } from "@/server/services/chatAnalytics";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const sessions = await listChatSessions(150);
    const analytics = computeChatAnalytics(sessions);
    return NextResponse.json({ ok: true, sessions, analytics });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load chat sessions.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
