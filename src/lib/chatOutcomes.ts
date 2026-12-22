import type { ChatSessionItem } from "@/types/admin";

export type ChatOutcome = "booked_call" | "wants_call" | "pricing" | "support" | "contact" | "qa_only";

export const CHAT_OUTCOMES: Record<
  ChatOutcome,
  { label: string; description: string; highIntent: boolean; className: string }
> = {
  booked_call: {
    label: "Booked a call",
    description: "Booked a Calendly call from the chatbot",
    highIntent: true,
    className: "bg-emerald-600 text-white border-emerald-600",
  },
  wants_call: {
    label: "Wants a call",
    description: "Asked to book a call, meeting or demo",
    highIntent: true,
    className: "bg-[#FA0F9C]/10 text-[#FA0F9C] border-[#FA0F9C]/25",
  },
  pricing: {
    label: "Asked about pricing",
    description: "Asked about pricing, costs or programs (Ignite, SuperNova, NovaX)",
    highIntent: true,
    className: "bg-[#008BF8]/10 text-[#0072CC] border-[#008BF8]/25",
  },
  support: {
    label: "Support request",
    description: "Raised a support ticket",
    highIntent: false,
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  contact: {
    label: "Contact captured",
    description: "Shared name and email, asked general questions",
    highIntent: false,
    className: "bg-slate-50 text-slate-600 border-slate-200",
  },
  qa_only: {
    label: "Q&A only",
    description: "Anonymous questions, no contact details",
    highIntent: false,
    className: "bg-slate-100 text-slate-500 border-slate-100",
  },
};

const BOOKING_INTENT =
  /\b(book|booking|schedule|calendly|demo|meeting|consultation|strategy (call|session)|get on a call|hop on a call|talk to (someone|a human|jen|sales|your team|an expert)|speak (to|with))\b/i;

const PRICING_INTENT =
  /\b(price|prices|pricing|priced|cost|costs|fee|fees|budget|quote|how much|rates?|investment|retainer|ignite|supernova|novax|sprints?|packages?)\b/i;

export function getChatOutcome(
  session: Pick<ChatSessionItem, "bookedCall" | "supportTicketRef" | "leadCaptured" | "messages">
): ChatOutcome {
  if (session.bookedCall) return "booked_call";
  const visitorText = session.messages
    .filter((m) => m.sender === "visitor")
    .map((m) => m.text)
    .join("\n");
  if (BOOKING_INTENT.test(visitorText)) return "wants_call";
  if (PRICING_INTENT.test(visitorText)) return "pricing";
  if (session.supportTicketRef) return "support";
  return session.leadCaptured ? "contact" : "qa_only";
}

export function isHighIntent(session: Parameters<typeof getChatOutcome>[0]): boolean {
  return CHAT_OUTCOMES[getChatOutcome(session)].highIntent;
}
