import { randomUUID } from "crypto";
import {
  InvokeAgentCommand,
  RetrieveAndGenerateCommand,
} from "@aws-sdk/client-bedrock-agent-runtime";
import { prisma } from "@/lib/prisma";
import { buildCalendlyUrl } from "@/lib/calendly";
import { recommendSiteLinks, SITE_LINKS } from "@/lib/siteLinks";
import {
  getBedrockAgentRuntimeClient,
  getBedrockModelArn,
  isBedrockAgentConfigured,
  isBedrockConfigured,
} from "@/server/services/awsClients";
import { syncChatLeadToHubSpot } from "@/server/services/leads";
import type { ChatSessionItem, ChatSessionReviewStatus } from "@/types/admin";

export class ChatSessionError extends Error {
  code: "SESSION_REQUIRED" | "SESSION_ENDED";
  constructor(code: "SESSION_REQUIRED" | "SESSION_ENDED", message: string) {
    super(message);
    this.code = code;
  }
}

export interface ChatAction {
  type: "redirect" | "book" | "support" | "lead" | "link";
  label: string;
  href?: string;
  path?: string;
}

export interface ChatReply {
  sessionId: string;
  text: string;
  citations: string[];
  actions: ChatAction[];
  leadCaptured?: boolean;
  calendlyTriggered?: boolean;
  supportTicketRef?: string;
}

function wantsBooking(text: string) {
  return /\b(book|schedule|call|calendly|meeting|strategy session|talk to jen|demo)\b/i.test(
    text
  );
}

// "support" alone is too broad ("do you support Azure?"), so match support-request phrasing.
const SUPPORT_REQUEST =
  /\b(existing client|need support|need help with|customer support|technical support|support team|support ticket|raise a ticket|open a ticket|billing|invoice|bug|not working|issue with|problem with|help desk)\b/i;

// "partner" alone appears in program names (Partner Development Manager, Partner Central).
const PARTNERSHIP_REQUEST =
  /\b(partnership|partner with|partnering with|become a partner|alliance with|reseller|referral partner)\b/i;

function wantsLead(text: string) {
  return /\b(contact|get in touch|reach out|sales|inquiry|enquire)\b/i.test(text);
}

function firstNameOf(name: string | null | undefined) {
  return (name || "").trim().split(/\s+/)[0] || "there";
}

function redirectReply(
  kind: "support" | "partnership",
  visitorName: string | null
): Omit<ChatReply, "sessionId"> {
  const first = firstNameOf(visitorName);

  if (kind === "support") {
    return {
      text: `I'm sorry to hear you're running into an issue, ${first}. Our support team handles client requests directly and responds within 24 hours. Please share the details on our Support page so the right specialist can pick it up promptly.`,
      citations: ["/support"],
      actions: [
        {
          type: "support",
          label: "Go to Support",
          path: "/support",
          href: "/support",
        },
      ],
    };
  }

  return {
    text: `Thank you for your interest in partnering with SaaSNova, ${first}. We work with hyperscalers, SIs, ISVs and channel partners on co-sell, marketplace and co-marketing initiatives. Please share a few details on our partnership form and our alliances team will follow up with you.`,
    citations: ["/partners"],
    actions: [
      {
        type: "lead",
        label: "Open Partnership Form",
        path: "/contact?type=partnership#send-message",
        href: "/contact?type=partnership#send-message",
      },
    ],
  };
}

export async function startChatSession(input: {
  name: string;
  email: string;
  company: string;
  pageUri?: string;
  visitorId?: string;
}) {
  const sessionId = `SES-${randomUUID().slice(0, 8).toUpperCase()}`;
  const email = input.email.toLowerCase();
  const [firstName, ...rest] = input.name.trim().split(/\s+/);

  const recentChat = await prisma.chatSession.findFirst({
    where: {
      leadEmail: email,
      startedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
    select: { id: true },
  });

  if (!recentChat) {
    try {
      await syncChatLeadToHubSpot({
        firstName,
        lastName: rest.join(" ") || "-",
        email,
        company: input.company.trim(),
        pageUri: input.pageUri,
      });
    } catch {
      // Lead sync must never block the visitor from chatting.
    }
  }

  await prisma.chatSession.create({
    data: {
      sessionId,
      bedrockSessionId: null,
      visitorId: input.visitorId || null,
      visitorName: input.name.trim(),
      company: input.company.trim(),
      leadEmail: email,
      leadCaptured: true,
      pageUri: input.pageUri || null,
    },
  });

  return {
    sessionId,
    text: `Thank you, ${firstName}. It's a pleasure to assist you and the ${input.company.trim()} team. Choose one of the top topics below, or ask your own question about cloud marketplace GTM, co-sell, or our programs.`,
  };
}

export async function endChatSession(input: {
  sessionId: string;
  rating?: number;
  comment?: string;
  endReason: "manual" | "closed" | "inactive";
}) {
  const session = await prisma.chatSession.findUnique({
    where: { sessionId: input.sessionId },
    select: { id: true },
  });
  if (!session) {
    throw new ChatSessionError("SESSION_REQUIRED", "Chat session not found.");
  }

  await prisma.chatSession.update({
    where: { id: session.id },
    data: {
      endedAt: new Date(),
      endReason: input.endReason,
      feedbackRating: input.rating ?? null,
      feedbackComment: input.comment || null,
      feedbackAt: input.rating ? new Date() : null,
    },
  });
}

async function localGroundedReply(
  message: string,
  sessionId: string,
  pageUri?: string
): Promise<Omit<ChatReply, "sessionId">> {
  const links = recommendSiteLinks(message, 3);
  const citations = links.map((l) => l.path);

  // Pull lightweight snippets from knowledge docs metadata + local company docs
  const docs = await prisma.knowledgeDocument.findMany({
    where: { status: "published" },
    orderBy: { updatedAt: "desc" },
    take: 40,
  });

  const q = message.toLowerCase();
  const queryTokens = q.split(/\s+/).filter((token) => token.length > 3);
  const localConfigs = await prisma.globalConfig.findMany({
    where: { key: { startsWith: "kb_local:" } },
    take: 40,
  });

  const localBodyByKey = new Map<string, string>();
  for (const cfg of localConfigs) {
    const rawKey = cfg.key.replace(/^kb_local:/, "");
    if (cfg.configData && typeof cfg.configData === "object") {
      const body = (cfg.configData as { body?: string }).body;
      if (body) localBodyByKey.set(rawKey, body);
    }
  }

  const matchedDocs = docs.filter((d) => {
    const localBody = localBodyByKey.get(d.s3Key) || "";
    const hay = `${d.title} ${d.pageUrl || ""} ${d.s3Key} ${localBody}`.toLowerCase();
    return queryTokens.some((token) => hay.includes(token));
  });

  const localBodies: string[] = [];
  for (const doc of matchedDocs.slice(0, 3)) {
    const body = localBodyByKey.get(doc.s3Key);
    if (body) localBodies.push(body.slice(0, 900));
  }

  const programHints: string[] = [];
  if (/\bpdmaas|partner development\b/i.test(message)) {
    programHints.push(
      "PDMaaS embeds a Partner Development Manager for co-sell, ACE deal flow, and Marketplace readiness. See Fractional Operators."
    );
  }
  if (/\bignite\b/i.test(message)) {
    programHints.push(
      "Ignite is a 1-month activation sprint for ISVs that need a listing or listed-but-stalled traction."
    );
  }
  if (/\bprm|prmaas\b/i.test(message)) {
    programHints.push(
      "PRMaaS (Partner Revenue Measurement) is offered free under Systems & Ops, with Starter/Growth/Enterprise governance tiers."
    );
  }
  if (/\bstorefront|sfaas\b/i.test(message)) {
    programHints.push(
      "SFaaS delivers multi-cloud Marketplace Storefront listing, private offers, and CPQ-style pricing dimensions."
    );
  }

  const resolution =
    programHints[0] ||
    localBodies[0]?.split("\n").slice(0, 6).join(" ").slice(0, 420) ||
    links[0]?.summary ||
    "SaaSNova runs operator-led cloud Marketplace GTM across AWS, Azure, and Google Cloud.";

  const actions: ChatAction[] = links.map((l) => ({
    type: "redirect" as const,
    label: l.label,
    path: l.path,
    href: l.path,
  }));

  let calendlyTriggered = false;
  if (wantsBooking(message) || /commercial|pricing|fit|scope/i.test(message)) {
    calendlyTriggered = true;
    actions.unshift({
      type: "book",
      label: "Book Founder Strategy Session",
      href: buildCalendlyUrl({ sessionId, pageUri }),
    });
  }

  if (wantsLead(message)) {
    actions.push({
      type: "lead",
      label: "Contact SaaSNova",
      path: "/contact#send-message",
      href: "/contact#send-message",
    });
  }

  const text = [
    resolution,
    "",
    calendlyTriggered
      ? "When you are ready, book a 30-min Founder Strategy Session and we will map listing + co-sell execution to your stage."
      : "If you want a tailored roadmap, I can help you book a 30-min strategy call with our operator team.",
  ].join("\n");

  return {
    text,
    citations: Array.from(new Set([...citations, ...matchedDocs.map((d) => d.pageUrl || d.s3Key)])),
    actions,
    calendlyTriggered,
  };
}

function parseAgentTraceForActions(
  completion: string,
  sessionId: string,
  pageUri?: string
): { citations: string[]; actions: ChatAction[]; calendlyTriggered: boolean } {
  const citations: string[] = [];
  const actions: ChatAction[] = [];
  let calendlyTriggered = false;

  for (const link of SITE_LINKS) {
    if (completion.includes(link.path)) {
      citations.push(link.path);
      actions.push({
        type: "redirect",
        label: link.label,
        path: link.path,
        href: link.path,
      });
    }
  }

  if (/calendly\.com|book .*session|strategy session/i.test(completion)) {
    calendlyTriggered = true;
    actions.unshift({
      type: "book",
      label: "Book Founder Strategy Session",
      href: buildCalendlyUrl({ sessionId, pageUri }),
    });
  }

  if (/\/support/i.test(completion)) {
    actions.push({
      type: "support",
      label: "Open Support",
      path: "/support",
      href: "/support",
    });
  }

  return {
    citations: Array.from(new Set(citations)).slice(0, 6),
    actions: actions.slice(0, 6),
    calendlyTriggered,
  };
}

async function invokeBedrockAgent(
  message: string,
  session: {
    sessionId: string;
    bedrockSessionId: string | null;
    visitorName: string | null;
    company: string | null;
  },
  pageUri?: string
): Promise<Omit<ChatReply, "sessionId">> {
  const client = getBedrockAgentRuntimeClient();
  const command = new InvokeAgentCommand({
    agentId: process.env.BEDROCK_AGENT_ID!,
    agentAliasId: process.env.BEDROCK_AGENT_ALIAS_ID!,
    sessionId: session.bedrockSessionId || session.sessionId,
    inputText: [
      session.visitorName
        ? `Visitor: ${session.visitorName}${session.company ? ` from ${session.company}` : ""}`
        : null,
      pageUri ? `Visitor is currently on page: ${pageUri}` : null,
      `Session ID: ${session.sessionId}`,
      `User message: ${message}`,
    ]
      .filter(Boolean)
      .join("\n"),
    enableTrace: false,
  });

  const response = await client.send(command);
  let completion = "";

  if (response.completion) {
    for await (const event of response.completion) {
      if (event.chunk?.bytes) {
        completion += new TextDecoder().decode(event.chunk.bytes);
      }
    }
  }

  if (!completion.trim()) {
    completion =
      "I can help with SaaSNova marketplace GTM programs. Ask about Ignite, PDMaaS, Storefront, or book a strategy session.";
  }

  const parsed = parseAgentTraceForActions(completion, session.sessionId, pageUri);
  if (parsed.actions.length === 0) {
    const links = recommendSiteLinks(message, 2);
    for (const l of links) {
      parsed.actions.push({
        type: "redirect",
        label: l.label,
        path: l.path,
        href: l.path,
      });
      parsed.citations.push(l.path);
    }
  }

  return {
    text: completion.trim(),
    citations: parsed.citations,
    actions: parsed.actions,
    calendlyTriggered: parsed.calendlyTriggered,
  };
}

const SPARK_KB_PROMPT = [
  "You are Spark, the SaaSNova operator-led Cloud GTM assistant.",
  "Your tone is formal, friendly, and consultative. Address the visitor by first name when provided.",
  "Answer only from the search results below.",
  "Structure answers as a short paragraph, then key points as bullets, then recommended website paths (for example /solutions/growth-programs) for more detail.",
  "For commercial intent, pricing, scope, fit, or when the visitor asks to book or speak with Jen, offer a 30-min Founder Strategy Session.",
  "For support requests from existing clients, reply with a short paragraph and direct them to /support. Do not offer a sales call in that reply.",
  "For partnership requests, reply with a short paragraph and direct them to /contact?type=partnership. Do not offer a sales call in that reply.",
  "Never invent pricing. If the search results do not cover the question, say so honestly and offer a 30-min Founder Strategy Session.",
  "",
  "Search results:",
  "<context>",
  "$search_results$",
  "</context>",
  "",
  "$output_format_instructions$",
  "",
  "Visitor query: $query$",
].join("\n");

function mapS3UriToSitePath(uri: string): string | null {
  const match = uri.match(/\/website\/pages(\/[^.]+)\.md$/);
  if (match) {
    return match[1] === "/home" ? "/" : match[1];
  }
  if (uri.includes("/website/resources/")) return "/resources";
  if (uri.includes("/website/careers/")) return "/careers";
  return null;
}

async function invokeBedrockKnowledgeBase(
  message: string,
  session: {
    id: string;
    sessionId: string;
    bedrockSessionId: string | null;
    visitorName: string | null;
    company: string | null;
  },
  pageUri?: string
): Promise<Omit<ChatReply, "sessionId">> {
  const client = getBedrockAgentRuntimeClient();
  const knowledgeBaseId = process.env.BEDROCK_KNOWLEDGE_BASE_ID!;
  const modelArn = getBedrockModelArn();

  const contextPrefix = [
    session.visitorName
      ? `Visitor: ${firstNameOf(session.visitorName)}${session.company ? ` from ${session.company}` : ""}`
      : null,
    pageUri ? `Current page: ${pageUri}` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  const inputText = contextPrefix ? `[${contextPrefix}] ${message}` : message;

  // RetrieveAndGenerate requires Bedrock-issued sessionIds; ignore legacy SES-* ids.
  const existingBedrockSessionId =
    session.bedrockSessionId && !session.bedrockSessionId.startsWith("SES-")
      ? session.bedrockSessionId
      : undefined;

  const buildCommand = (bedrockSessionId?: string) =>
    new RetrieveAndGenerateCommand({
      ...(bedrockSessionId ? { sessionId: bedrockSessionId } : {}),
      input: { text: inputText },
      retrieveAndGenerateConfiguration: {
        type: "KNOWLEDGE_BASE",
        knowledgeBaseConfiguration: {
          knowledgeBaseId,
          modelArn,
          retrievalConfiguration: {
            vectorSearchConfiguration: {
              numberOfResults: 5,
            },
          },
          generationConfiguration: {
            promptTemplate: {
              textPromptTemplate: SPARK_KB_PROMPT,
            },
            inferenceConfig: {
              textInferenceConfig: {
                temperature: 0.2,
                maxTokens: 700,
              },
            },
          },
        },
      },
    });

  let response;
  try {
    response = await client.send(buildCommand(existingBedrockSessionId));
  } catch (err) {
    // If Bedrock's session expired, retry once with a fresh Bedrock session.
    if (existingBedrockSessionId) {
      response = await client.send(buildCommand(undefined));
    } else {
      throw err;
    }
  }

  if (response.sessionId && response.sessionId !== session.bedrockSessionId) {
    await prisma.chatSession.update({
      where: { id: session.id },
      data: { bedrockSessionId: response.sessionId },
    });
  }

  let completion = response.output?.text?.trim() || "";
  if (!completion) {
    completion =
      "I can help with SaaSNova marketplace GTM programs. Ask about Ignite, PDMaaS, Storefront, or book a strategy session.";
  }

  const parsed = parseAgentTraceForActions(completion, session.sessionId, pageUri);

  for (const cit of response.citations || []) {
    for (const ref of cit.retrievedReferences || []) {
      const pageUrlMeta = ref.metadata?.pageurl;
      if (typeof pageUrlMeta === "string" && pageUrlMeta.startsWith("/")) {
        parsed.citations.push(pageUrlMeta);
        continue;
      }
      const s3Uri = ref.location?.s3Location?.uri;
      if (s3Uri) {
        const mapped = mapS3UriToSitePath(s3Uri);
        if (mapped) parsed.citations.push(mapped);
      }
    }
  }

  if (
    !parsed.calendlyTriggered &&
    (wantsBooking(message) || /\b(commercial|pricing|cost|scope|fit)\b/i.test(message))
  ) {
    parsed.calendlyTriggered = true;
    parsed.actions.unshift({
      type: "book",
      label: "Book Founder Strategy Session",
      href: buildCalendlyUrl({ sessionId: session.sessionId, pageUri }),
    });
  }

  if (wantsLead(message) && !parsed.actions.some((a) => a.type === "lead")) {
    parsed.actions.push({
      type: "lead",
      label: "Contact SaaSNova",
      path: "/contact#send-message",
      href: "/contact#send-message",
    });
  }

  if (parsed.actions.length === 0) {
    const links = recommendSiteLinks(message, 2);
    for (const l of links) {
      parsed.actions.push({
        type: "redirect",
        label: l.label,
        path: l.path,
        href: l.path,
      });
      parsed.citations.push(l.path);
    }
  }

  return {
    text: completion,
    citations: Array.from(new Set(parsed.citations)).slice(0, 6),
    actions: parsed.actions.slice(0, 6),
    calendlyTriggered: parsed.calendlyTriggered,
  };
}

export async function handleChatMessage(input: {
  message: string;
  sessionId: string;
  pageUri?: string;
}): Promise<ChatReply> {
  const session = await prisma.chatSession.findUnique({
    where: { sessionId: input.sessionId },
  });
  if (!session || !session.leadEmail) {
    throw new ChatSessionError(
      "SESSION_REQUIRED",
      "Please share your details to start the conversation."
    );
  }
  if (session.endedAt) {
    throw new ChatSessionError(
      "SESSION_ENDED",
      "This conversation has ended. Please start a new chat."
    );
  }

  await prisma.chatMessage.create({
    data: {
      sessionId: session.id,
      sender: "visitor",
      text: input.message,
    },
  });

  const replyCore = SUPPORT_REQUEST.test(input.message)
    ? redirectReply("support", session.visitorName)
    : PARTNERSHIP_REQUEST.test(input.message)
      ? redirectReply("partnership", session.visitorName)
      : isBedrockAgentConfigured()
        ? await invokeBedrockAgent(input.message, session, input.pageUri)
        : isBedrockConfigured()
          ? await invokeBedrockKnowledgeBase(input.message, session, input.pageUri)
          : await localGroundedReply(input.message, session.sessionId, input.pageUri);

  const calendlyTriggered = session.calendlyTriggered || Boolean(replyCore.calendlyTriggered);

  await prisma.chatMessage.create({
    data: {
      sessionId: session.id,
      sender: "bot",
      text: replyCore.text,
      citations: replyCore.citations,
      actions: replyCore.actions as unknown as object[],
    },
  });

  await prisma.chatSession.update({
    where: { id: session.id },
    data: {
      messageCount: { increment: 2 },
      pageUri: input.pageUri || session.pageUri,
      calendlyTriggered,
    },
  });

  return {
    sessionId: session.sessionId,
    text: replyCore.text,
    citations: replyCore.citations,
    actions: replyCore.actions,
    leadCaptured: session.leadCaptured,
    calendlyTriggered,
  };
}

export async function listChatSessions(limit = 150): Promise<ChatSessionItem[]> {
  const [sessions, triageConfig, chatBookings] = await Promise.all([
    prisma.chatSession.findMany({
      orderBy: { startedAt: "desc" },
      take: limit,
      include: {
        messages: { orderBy: { createdAt: "asc" } },
      },
    }),
    prisma.globalConfig.findUnique({ where: { key: "chat_session_triage" } }),
    prisma.calendlyBooking.findMany({
      where: { status: { not: "cancelled" }, notes: { startsWith: "Chatbot session:" } },
      select: { notes: true },
    }),
  ]);

  const bookedSessionIds = new Set(
    chatBookings.map((b) => b.notes?.replace("Chatbot session:", "").trim()).filter(Boolean)
  );

  const triageMap =
    triageConfig?.configData && typeof triageConfig.configData === "object"
      ? (triageConfig.configData as Record<
          string,
          { status?: string; notes?: string }
        >)
      : {};

  return sessions.map((s) => {
    const endDate = s.endedAt || s.updatedAt;
    const durationSeconds = Math.max(
      0,
      Math.round((endDate.getTime() - s.startedAt.getTime()) / 1000)
    );
    const triage = triageMap[s.id];
    const reviewStatus: ChatSessionReviewStatus =
      triage?.status === "reviewed" ||
      triage?.status === "follow_up" ||
      triage?.status === "archived"
        ? triage.status
        : "new";

    return {
      id: s.id,
      sessionId: s.sessionId,
      visitorId: s.visitorId || `Visitor ${s.sessionId}`,
      visitorName: s.visitorName || undefined,
      company: s.company || undefined,
      endReason: s.endReason || undefined,
      feedbackRating: s.feedbackRating ?? undefined,
      feedbackComment: s.feedbackComment || undefined,
      startedAt: s.startedAt.toISOString(),
      endedAt: endDate.toISOString(),
      durationSeconds,
      pageUri: s.pageUri || undefined,
      messageCount: s.messageCount,
      leadCaptured: s.leadCaptured,
      leadEmail: s.leadEmail || undefined,
      calendlyTriggered: s.calendlyTriggered,
      bookedCall: bookedSessionIds.has(s.sessionId),
      supportTicketRef: s.supportTicketRef || undefined,
      visitorLocation: s.visitorLocation || undefined,
      reviewStatus,
      reviewNotes: triage?.notes || undefined,
      messages: s.messages.map((m) => ({
        id: m.id,
        sender: m.sender === "visitor" ? ("visitor" as const) : ("bot" as const),
        text: m.text,
        timestamp: m.createdAt.toISOString(),
        citations: Array.isArray(m.citations)
          ? (m.citations as string[])
          : undefined,
        actions: Array.isArray(m.actions)
          ? (m.actions as Array<{
              type?: string;
              label: string;
              href?: string;
              path?: string;
            }>)
          : undefined,
      })),
    };
  });
}
