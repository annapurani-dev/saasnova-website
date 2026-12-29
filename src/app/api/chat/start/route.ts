import { NextResponse } from "next/server";
import { chatStartSchema } from "@/server/validation/schemas";
import { ChatSessionError, startChatSession } from "@/server/services/chatbot";
import { allowRequest, clientKey } from "@/server/services/rateLimit";

export async function POST(request: Request) {
  try {
    if (
      !allowRequest(clientKey(request, "chat-start"), 5) ||
      !allowRequest(clientKey(request, "chat-start-hour"), 20, 60 * 60_000)
    ) {
      return NextResponse.json(
        { error: "You've started a few chats in a row. Please wait a little and try again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = chatStartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your details." },
        { status: 400 }
      );
    }

    const result = await startChatSession(parsed.data);
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (error) {
    if (error instanceof ChatSessionError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 429 });
    }
    console.error("[chat] start failed", error);
    return NextResponse.json(
      { error: "Sorry, we couldn't start the chat just now. Please try again in a moment." },
      { status: 500 }
    );
  }
}
