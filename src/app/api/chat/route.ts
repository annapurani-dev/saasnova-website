import { NextResponse } from "next/server";
import { chatMessageSchema } from "@/server/validation/schemas";
import { ChatSessionError, handleChatMessage } from "@/server/services/chatbot";
import { allowRequest, clientKey } from "@/server/services/rateLimit";

export async function POST(request: Request) {
  try {
    if (!allowRequest(clientKey(request, "chat"), 30)) {
      return NextResponse.json(
        { error: "Too many chat requests. Please wait a moment." },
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

    const reply = await handleChatMessage(parsed.data);
    return NextResponse.json({ ok: true, ...reply });
  } catch (error) {
    if (error instanceof ChatSessionError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 400 });
    }
    const message =
      error instanceof Error ? error.message : "Unable to process chat message.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
