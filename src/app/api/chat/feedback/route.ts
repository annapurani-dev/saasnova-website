import { NextResponse } from "next/server";
import { chatFeedbackSchema } from "@/server/validation/schemas";
import { ChatSessionError, endChatSession } from "@/server/services/chatbot";
import { allowRequest, clientKey } from "@/server/services/rateLimit";

export async function POST(request: Request) {
  try {
    if (!allowRequest(clientKey(request, "chat-feedback"), 10)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = chatFeedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid feedback." },
        { status: 400 }
      );
    }

    await endChatSession(parsed.data);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ChatSessionError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Unable to save feedback right now." },
      { status: 500 }
    );
  }
}
