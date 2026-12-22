import type {
  AnalyticsTimeRange,
  ChatAnalyticsSummary,
  ChatSessionItem,
  CitationStatItem,
  EntryPageStatItem,
  RepeatedQuestionPattern,
  TopicQuestionItem,
  TopicStatItem,
  UsageSeriesPoint,
} from "@/types/admin";
import { isHighIntent } from "@/lib/chatOutcomes";

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "have", "what", "when",
  "where", "which", "who", "whom", "how", "why", "can", "could", "would", "should",
  "does", "do", "did", "are", "is", "was", "were", "you", "your", "our", "we",
  "about", "into", "tell", "give", "show", "need", "want", "please", "help", "more",
  "there", "here", "any", "get", "see",
]);

const TOPIC_RULES: Array<{ topic: string; pattern: RegExp }> = [
  {
    topic: "Pricing & Growth Sprints",
    pattern: /\b(price|pricing|cost|fee|budget|ignite|supernova|novax|sprint|tier|package|contract|commercial|fit|scope)\b/i,
  },
  {
    topic: "Fractional Operators",
    pattern: /\b(pdmaas|pmmaas|palaas|fractional|embedded|dedicated operator|pdm|pmm|pal)\b/i,
  },
  {
    topic: "Marketplace & Storefront",
    pattern: /\b(marketplace|listing|listed|storefront|sfaas|cppo|private offer|transact|aws|azure|gcp|google cloud)\b/i,
  },
  {
    topic: "Co-Sell & ACE",
    pattern: /\b(co-sell|cosell|ace|deal reg|apn|rep|pipeline|operator|tackle|clazar|prm|prmaas)\b/i,
  },
  {
    topic: "Strategy Call & Booking",
    pattern: /\b(book|schedule|calendly|call|meeting|session|jen|dawson|talk|demo|intro)\b/i,
  },
  {
    topic: "Support & Account",
    pattern: /\b(support|ticket|issue|bug|billing|invoice|help desk|disbursement|login)\b/i,
  },
  {
    topic: "Partnerships & Alliances",
    pattern: /\b(partner|alliance|ecosystem|hyperscaler|si|reseller|referral|collaboration)\b/i,
  },
];

const ENTRY_PAGE_LABELS: Record<string, string> = {
  "/": "Home Page",
  "/contact": "Contact Page",
  "/partners": "Partners Hub",
  "/about": "About Page",
  "/careers": "Careers Page",
  "/support": "Support Desk",
  "/resources": "Resources Hub",
  "/solutions": "Solutions Overview",
  "/solutions/storefront": "Solutions · Storefront",
  "/solutions/growth-programs": "Solutions · Growth Programs",
  "/solutions/fractional-operators": "Solutions · Fractional Operators",
  "/solutions/systems-ops": "Solutions · Systems & Ops",
};

export function formatChatPageLabel(raw?: string): string {
  const val = (raw || "").trim();
  if (!val) return "Home Page";
  let path = val;
  if (val.startsWith("http")) {
    try {
      path = new URL(val).pathname;
    } catch {
      path = val;
    }
  }
  const clean = path !== "/" ? path.replace(/\/+$/, "") : "/";
  if (ENTRY_PAGE_LABELS[clean]) return ENTRY_PAGE_LABELS[clean];
  const parts = clean.split("/").filter(Boolean);
  if (parts.length === 0) return "Home Page";
  return parts
    .map((p) => p.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))
    .join(" · ");
}

export function normalizeChatPagePath(raw?: string): string {
  const val = (raw || "").trim();
  if (!val) return "/";
  let path = val;
  if (val.startsWith("http")) {
    try {
      path = new URL(val).pathname;
    } catch {
      path = val;
    }
  }
  return path !== "/" ? path.replace(/\/+$/, "") : "/";
}

export function classifyQuestionTopic(text: string): string {
  for (const rule of TOPIC_RULES) {
    if (rule.pattern.test(text)) return rule.topic;
  }
  return "General Inquiry";
}

export function getSessionTopic(session: ChatSessionItem): string {
  for (const msg of session.messages) {
    if (msg.sender !== "visitor") continue;
    const clean = msg.text.trim();
    if (!clean || /^(hi|hello|hey|thanks|thank you|ok|okay)[.!?]*$/i.test(clean)) {
      continue;
    }
    const topic = classifyQuestionTopic(clean);
    if (topic !== "General Inquiry") return topic;
  }
  const firstVisitor = session.messages.find((m) => m.sender === "visitor");
  if (firstVisitor) return classifyQuestionTopic(firstVisitor.text);
  if (session.supportTicketRef) return "Support & Account";
  if (session.calendlyTriggered) return "Strategy Call & Booking";
  return "General Inquiry";
}

function parseSessionDate(raw: string): Date | null {
  if (!raw) return null;
  const parsed = Date.parse(raw);
  if (!Number.isNaN(parsed)) return new Date(parsed);
  // Handle fallback formatted timestamps like "2026-11-27 22:10 EST"
  const isoGuess = raw.replace(" ", "T").replace(/\s+[A-Z]{2,5}$/, "");
  const fallback = Date.parse(isoGuess);
  return Number.isNaN(fallback) ? null : new Date(fallback);
}

function toDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDayShort(d: Date): string {
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function formatDayFull(d: Date): string {
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function tokenizeQuestion(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function tokenOverlap(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let overlap = 0;
  for (const tok of setA) {
    if (setB.has(tok)) overlap++;
  }
  const minLen = Math.min(setA.size, setB.size);
  return minLen > 0 ? overlap / minLen : 0;
}

export function computeChatAnalytics(
  allSessions: ChatSessionItem[],
  range: AnalyticsTimeRange = "all"
): ChatAnalyticsSummary {
  const now = new Date();
  const dayWindow =
    range === "7d" ? 7 : range === "14d" ? 14 : range === "30d" ? 30 : null;

  const cutoffMs = dayWindow
    ? new Date(now.getFullYear(), now.getMonth(), now.getDate() - (dayWindow - 1)).getTime()
    : null;

  const sessions = allSessions.filter((s) => {
    if (cutoffMs === null) return true;
    const parsed = parseSessionDate(s.startedAt);
    return parsed ? parsed.getTime() >= cutoffMs : false;
  });

  const totalSessions = sessions.length;
  let totalMessages = 0;
  let visitorMessages = 0;
  let engagedSessions = 0;
  let leadCaptureCount = 0;
  let calendlyCount = 0;
  let convertedSessions = 0;
  let supportTicketCount = 0;
  let totalDuration = 0;
  let durationCount = 0;
  let totalBotReplies = 0;
  let groundedReplies = 0;

  interface TopicAccumulator {
    topic: string;
    count: number;
    sessionIds: Set<string>;
    groundedCount: number;
    gapCount: number;
    convertedSessionIds: Set<string>;
    questionClusters: Array<{
      text: string;
      tokens: string[];
      count: number;
      sessionIds: Set<string>;
      gapHits: number;
    }>;
  }

  interface PageAccumulator {
    pageUri: string;
    label: string;
    sessions: number;
    messages: number;
    leads: number;
    calendly: number;
    conversions: number;
  }

  const topicMap = new Map<string, TopicAccumulator>();
  const pageMap = new Map<string, PageAccumulator>();
  const citationMap = new Map<string, number>();
  const dayBucketMap = new Map<
    string,
    { sessions: number; messages: number; conversions: number }
  >();

  interface ClusterAccumulator {
    id: string;
    canonicalQuestion: string;
    topic: string;
    tokens: string[];
    count: number;
    sessionIds: Set<string>;
    variations: Set<string>;
    gapHits: number;
  }
  const clusters: ClusterAccumulator[] = [];

  let minDate: Date | null = null;
  let maxDate: Date | null = null;

  for (const session of sessions) {
    const isConverted = isHighIntent(session);
    if (session.leadCaptured) leadCaptureCount++;
    if (session.calendlyTriggered) calendlyCount++;
    if (isConverted) convertedSessions++;
    if (session.supportTicketRef) supportTicketCount++;

    const msgCount = session.messageCount || session.messages.length;
    totalMessages += msgCount;

    const visitorTurnCount = session.messages.filter(
      (m) => m.sender === "visitor"
    ).length;
    if (visitorTurnCount >= 2 || msgCount >= 4) {
      engagedSessions++;
    }

    if (typeof session.durationSeconds === "number" && session.durationSeconds >= 0) {
      totalDuration += session.durationSeconds;
      durationCount++;
    } else {
      const start = parseSessionDate(session.startedAt);
      const end = parseSessionDate(session.endedAt);
      if (start && end && end.getTime() >= start.getTime()) {
        totalDuration += Math.round((end.getTime() - start.getTime()) / 1000);
        durationCount++;
      }
    }

    const startDate = parseSessionDate(session.startedAt);
    if (startDate) {
      if (!minDate || startDate < minDate) minDate = startDate;
      if (!maxDate || startDate > maxDate) maxDate = startDate;
      const key = toDayKey(startDate);
      const bucket = dayBucketMap.get(key) || {
        sessions: 0,
        messages: 0,
        conversions: 0,
      };
      bucket.sessions++;
      bucket.messages += msgCount;
      if (isConverted) bucket.conversions++;
      dayBucketMap.set(key, bucket);
    }

    const pagePath = normalizeChatPagePath(session.pageUri);
    const pageLabel = formatChatPageLabel(pagePath);
    const existingPage = pageMap.get(pagePath) || {
      pageUri: pagePath,
      label: pageLabel,
      sessions: 0,
      messages: 0,
      leads: 0,
      calendly: 0,
      conversions: 0,
    };
    existingPage.sessions++;
    existingPage.messages += msgCount;
    if (session.leadCaptured) existingPage.leads++;
    if (session.calendlyTriggered) existingPage.calendly++;
    if (isConverted) existingPage.conversions++;
    pageMap.set(pagePath, existingPage);

    for (let idx = 0; idx < session.messages.length; idx++) {
      const msg = session.messages[idx];
      if (msg.sender === "bot") {
        totalBotReplies++;
        const cites = msg.citations ?? [];
        if (cites.length > 0) groundedReplies++;
        for (const cite of cites) {
          citationMap.set(cite, (citationMap.get(cite) || 0) + 1);
        }
        continue;
      }

      const cleanText = msg.text.trim();
      if (!cleanText || cleanText.length < 4) continue;
      if (/^(hi|hello|hey|thanks|thank you|ok|okay)[.!?]*$/i.test(cleanText)) {
        continue;
      }

      visitorMessages++;
      const topic = classifyQuestionTopic(cleanText);
      const nextMsg = session.messages[idx + 1];
      const hasCitation =
        nextMsg?.sender === "bot" &&
        Array.isArray(nextMsg.citations) &&
        nextMsg.citations.length > 0;

      const tokens = tokenizeQuestion(cleanText);

      // Update topic accumulator
      let topicAcc = topicMap.get(topic);
      if (!topicAcc) {
        topicAcc = {
          topic,
          count: 0,
          sessionIds: new Set(),
          groundedCount: 0,
          gapCount: 0,
          convertedSessionIds: new Set(),
          questionClusters: [],
        };
        topicMap.set(topic, topicAcc);
      }
      topicAcc.count++;
      topicAcc.sessionIds.add(session.id);
      if (hasCitation) topicAcc.groundedCount++;
      else topicAcc.gapCount++;
      if (isConverted) topicAcc.convertedSessionIds.add(session.id);

      const topicQ =
        tokens.length > 0
          ? topicAcc.questionClusters.find(
              (qc) => tokenOverlap(tokens, qc.tokens) >= 0.55
            )
          : topicAcc.questionClusters.find(
              (qc) => qc.text.toLowerCase() === cleanText.toLowerCase()
            );

      if (topicQ) {
        topicQ.count++;
        topicQ.sessionIds.add(session.id);
        if (!hasCitation) topicQ.gapHits++;
      } else {
        topicAcc.questionClusters.push({
          text: cleanText,
          tokens,
          count: 1,
          sessionIds: new Set([session.id]),
          gapHits: hasCitation ? 0 : 1,
        });
      }

      // Global repeated question clustering
      let matchedCluster: ClusterAccumulator | null = null;
      if (tokens.length > 0) {
        for (const cluster of clusters) {
          if (tokenOverlap(tokens, cluster.tokens) >= 0.55) {
            matchedCluster = cluster;
            break;
          }
        }
      } else {
        const lower = cleanText.toLowerCase();
        matchedCluster =
          clusters.find((c) => c.canonicalQuestion.toLowerCase() === lower) ?? null;
      }

      if (matchedCluster) {
        matchedCluster.count++;
        matchedCluster.sessionIds.add(session.id);
        if (matchedCluster.variations.size < 4) {
          matchedCluster.variations.add(cleanText);
        }
        if (!hasCitation) matchedCluster.gapHits++;
      } else {
        clusters.push({
          id: `q-${clusters.length + 1}`,
          canonicalQuestion: cleanText,
          topic,
          tokens,
          count: 1,
          sessionIds: new Set([session.id]),
          variations: new Set([cleanText]),
          gapHits: hasCitation ? 0 : 1,
        });
      }
    }
  }

  // Build continuous daily usageSeries
  const usageSeries: UsageSeriesPoint[] = [];
  if (dayWindow) {
    for (let offset = dayWindow - 1; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      const key = toDayKey(d);
      const hit = dayBucketMap.get(key) || { sessions: 0, messages: 0, conversions: 0 };
      usageSeries.push({
        dateKey: key,
        label: formatDayShort(d),
        fullDate: formatDayFull(d),
        sessions: hit.sessions,
        messages: hit.messages,
        conversions: hit.conversions,
      });
    }
  } else if (minDate && maxDate) {
    const startCursor = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
    const endCursor = new Date(
      Math.max(maxDate.getTime(), new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime())
    );
    const totalDays = Math.min(
      60,
      Math.max(1, Math.round((endCursor.getTime() - startCursor.getTime()) / 86400000) + 1)
    );
    // Keep chart readable: cap at last 60 days from endCursor if wide span
    const effectiveStart = new Date(
      endCursor.getFullYear(),
      endCursor.getMonth(),
      endCursor.getDate() - (totalDays - 1)
    );
    for (let i = 0; i < totalDays; i++) {
      const d = new Date(
        effectiveStart.getFullYear(),
        effectiveStart.getMonth(),
        effectiveStart.getDate() + i
      );
      const key = toDayKey(d);
      const hit = dayBucketMap.get(key) || { sessions: 0, messages: 0, conversions: 0 };
      usageSeries.push({
        dateKey: key,
        label: formatDayShort(d),
        fullDate: formatDayFull(d),
        sessions: hit.sessions,
        messages: hit.messages,
        conversions: hit.conversions,
      });
    }
  }

  const totalQuestionSignals = Math.max(1, visitorMessages);
  const repeatedQuestions: RepeatedQuestionPattern[] = clusters
    .sort((a, b) => b.count - a.count || b.sessionIds.size - a.sessionIds.size)
    .slice(0, 12)
    .map((c) => ({
      id: c.id,
      canonicalQuestion: c.canonicalQuestion,
      topic: c.topic,
      count: c.count,
      sharePercent: Math.round((c.count / totalQuestionSignals) * 100),
      sessionIds: Array.from(c.sessionIds),
      sampleVariations: Array.from(c.variations),
      hasGap: c.gapHits > c.count / 2,
    }));

  const topicBreakdown: TopicStatItem[] = Array.from(topicMap.values())
    .sort((a, b) => b.count - a.count || b.sessionIds.size - a.sessionIds.size)
    .map((acc) => {
      const topQuestions: TopicQuestionItem[] = acc.questionClusters
        .sort((a, b) => b.count - a.count || b.sessionIds.size - a.sessionIds.size)
        .slice(0, 5)
        .map((qc) => ({
          text: qc.text,
          count: qc.count,
          sessionIds: Array.from(qc.sessionIds),
          hasGap: qc.gapHits > qc.count / 2,
        }));

      return {
        topic: acc.topic,
        count: acc.count,
        sharePercent: Math.round((acc.count / totalQuestionSignals) * 100),
        sessionsCount: acc.sessionIds.size,
        sessionIds: Array.from(acc.sessionIds),
        groundedCount: acc.groundedCount,
        gapCount: acc.gapCount,
        conversions: acc.convertedSessionIds.size,
        topQuestions,
      };
    });

  const entryPages: EntryPageStatItem[] = Array.from(pageMap.values())
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 10)
    .map((entry) => ({
      pageUri: entry.pageUri,
      label: entry.label,
      sessions: entry.sessions,
      avgMessages:
        entry.sessions > 0
          ? Number((entry.messages / entry.sessions).toFixed(1))
          : 0,
      leads: entry.leads,
      calendly: entry.calendly,
      conversions: entry.conversions,
      conversionRate:
        entry.sessions > 0
          ? Math.round((entry.conversions / entry.sessions) * 100)
          : 0,
    }));

  const totalCitationUses = Array.from(citationMap.values()).reduce(
    (sum, n) => sum + n,
    0
  );
  const topCitations: CitationStatItem[] = Array.from(citationMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([path, count]) => ({
      path,
      label: formatChatPageLabel(path.split("#")[0]),
      count,
      sharePercent:
        totalCitationUses > 0 ? Math.round((count / totalCitationUses) * 100) : 0,
    }));

  const knowledgeGaps = repeatedQuestions.filter((q) => q.hasGap).slice(0, 6);

  const dateRangeLabel =
    dayWindow !== null
      ? `Last ${dayWindow} days`
      : minDate && maxDate
      ? `${formatDayFull(minDate)} – ${formatDayFull(maxDate)}`
      : "All recorded activity";

  return {
    dateRangeLabel,
    totalSessions,
    totalMessages,
    visitorMessages,
    engagedSessions,
    engagedRate:
      totalSessions > 0 ? Math.round((engagedSessions / totalSessions) * 100) : 0,
    avgMessagesPerSession:
      totalSessions > 0 ? Number((totalMessages / totalSessions).toFixed(1)) : 0,
    avgDurationSeconds:
      durationCount > 0 ? Math.round(totalDuration / durationCount) : 0,
    leadCaptureCount,
    leadCaptureRate:
      totalSessions > 0 ? Math.round((leadCaptureCount / totalSessions) * 100) : 0,
    calendlyCount,
    calendlyRate:
      totalSessions > 0 ? Math.round((calendlyCount / totalSessions) * 100) : 0,
    convertedSessions,
    combinedConversionRate:
      totalSessions > 0
        ? Math.round((convertedSessions / totalSessions) * 100)
        : 0,
    supportTicketCount,
    totalBotReplies,
    groundedReplies,
    groundingRate:
      totalBotReplies > 0
        ? Math.round((groundedReplies / totalBotReplies) * 100)
        : 0,
    usageSeries,
    repeatedQuestions,
    topicBreakdown,
    entryPages,
    topCitations,
    knowledgeGaps,
  };
}
