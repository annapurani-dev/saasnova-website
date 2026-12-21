import { NextResponse } from "next/server";
import { chatStartSchema } from "@/server/validation/schemas";
import { startChatSession } from "@/server/services/chatbot";
import { allowRequest, clientKey } from "@/server/services/rateLimit";

export async function POST(request: Request) {
  try {
    if (!allowRequest(clientKey(request, "chat-start"), 10)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment." },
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
  } catch {
    return NextResponse.json(
      { error: "Unable to start the chat right now. Please try again." },
      { status: 500 }
    );
  }
}
