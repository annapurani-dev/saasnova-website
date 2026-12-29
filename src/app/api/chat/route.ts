import { NextResponse } from "next/server";
import { chatMessageSchema } from "@/server/validation/schemas";
import { ChatSessionError, handleChatMessage } from "@/server/services/chatbot";
import { allowRequest, clientKey } from "@/server/services/rateLimit";

export async function POST(request: Request) {
  try {
    if (!allowRequest(clientKey(request, "chat"), 15)) {
      return NextResponse.json(
        { error: "You're sending messages quite quickly. Please give me a moment and try again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = chatMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid chat payload." },
        { status: 400 }
      );
    }

    if (!allowRequest(`chat-session:${parsed.data.sessionId}`, 10)) {
      return NextResponse.json(
        { error: "You're sending messages quite quickly. Please give me a moment and try again." },
        { status: 429 }
      );
    }

    const reply = await handleChatMessage(parsed.data);
    return NextResponse.json({ ok: true, ...reply });
  } catch (error) {
    if (error instanceof ChatSessionError) {
      const status = error.code === "LIMIT_REACHED" ? 429 : 400;
      return NextResponse.json({ error: error.message, code: error.code }, { status });
    }
    console.error("[chat] message failed", error);
    return NextResponse.json(
      { error: "Sorry, something went wrong on our side. Please try again in a moment." },
      { status: 500 }
    );
  }
}
