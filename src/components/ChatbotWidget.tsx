"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  X,
  ArrowUp,
  ArrowRight,
  ExternalLink,
  Calendar,
  Star,
  LogOut,
  ChevronDown,
  User,
  Mail,
  Building2,
  ShieldCheck,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import NovaLiveBot from "@/components/NovaLiveBot";
import { trackEvent } from "@/lib/trackEvent";

interface ChatAction {
  type: "redirect" | "book" | "support" | "lead" | "link" | "reference" | "marketplace";
  label: string;
  href?: string;
  path?: string;
}

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  citations?: string[];
  actions?: ChatAction[];
  kind?: "idle-prompt";
  at?: number;
}

type Phase = "details" | "chat" | "idle" | "feedback" | "ended";
type EndReason = "manual" | "closed" | "inactive";

interface VisitorDetails {
  name: string;
  email: string;
  company: string;
}

interface PersistedChat {
  phase: Phase;
  sessionId: string | null;
  details: VisitorDetails;
  messages: ChatMessage[];
  hasConversation: boolean;
  lastActivity: number;
  endReason: EndReason;
}

const IDLE_MS = 15 * 60 * 1000;
const AUTO_END_MS = 2 * 60 * 1000;
const STORAGE_KEY = "spark-chat-v2";

const GREETING =
  "Good day, and welcome to SaaSNova. I'm Spark, your cloud GTM assistant. Before we begin, may I have a few details so I can assist you better?";

const POPULAR_TOPICS = [
  { label: "Growth programs", prompt: "Can you explain the Ignite, SuperNova and NovaX growth programs?" },
  { label: "AWS Marketplace listing timeline", prompt: "How fast can we get an AWS Marketplace listing?" },
  { label: "AWS PRM requirements", prompt: "What are the AWS PRM requirements?" },
  { label: "Partnering with SaaSNova", prompt: "How can we partner with SaaSNova?" },
  { label: "Support for existing clients", prompt: "I'm an existing client and need support." },
];

const CALENDLY_FALLBACK =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws?utm_source=chatbot&utm_medium=website";

const RATING_LABELS = ["", "Poor", "Fair", "Good", "Great", "Excellent"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let messageCounter = 0;
function newId() {
  messageCounter += 1;
  return `m-${Date.now()}-${messageCounter}`;
}

function nowMs() {
  return Date.now();
}

function loadPersistedChat(): PersistedChat | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PersistedChat) : null;
  } catch {
    sessionStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

function greetingMessage(): ChatMessage {
  return { id: "greeting", sender: "bot", text: GREETING };
}

function formatTime(at?: number) {
  if (!at) return "";
  return new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || "";
}

function renderText(text: string) {
  const formatted = text.replace(/^[ \t]*[-*][ \t]+/gm, "• ").replace(/^#{1,4}[ \t]+/gm, "");
  const parts = formatted.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-[#0F1923]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded-md bg-white px-1.5 py-0.5 text-[12px] text-[#0070CC] ring-1 ring-slate-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function uniquePageLinks(actions?: ChatAction[]) {
  const seen = new Set<string>();
  const links: { href: string; label: string; external: boolean }[] = [];
  for (const action of actions ?? []) {
    if (action.type === "book" || action.type === "reference" || action.type === "marketplace") continue;
    const href = action.href || action.path;
    if (!href || !href.startsWith("/") || href.startsWith("//") || seen.has(href)) continue;
    seen.add(href);
    links.push({
      href,
      label: action.label.replace(/^(go to|open|visit|view)\s+/i, ""),
      external: href.startsWith("http"),
    });
  }
  return links;
}

function referenceLinks(actions?: ChatAction[]) {
  return (actions ?? []).filter(
    (a): a is ChatAction & { href: string } =>
      a.type === "reference" && /^https:\/\/(docs\.)?aws\.amazon\.com\//.test(a.href || "")
  );
}

function marketplaceLinks(actions?: ChatAction[]) {
  return (actions ?? []).filter(
    (a): a is ChatAction & { href: string } =>
      a.type === "marketplace" &&
      /^https:\/\/aws\.amazon\.com\/marketplace\/pp\/prodview-[a-z0-9]+$/.test(a.href || "")
  );
}

const FRIENDLY_ERROR =
  "Sorry about that. I'm having a brief hiccup, but it should clear up in a moment. Please try your question again, or use one of the options below and our team will gladly help.";

interface ChatbotWidgetProps {
  pageUri?: string;
}

export default function ChatbotWidget({ pageUri }: ChatbotWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  // Restored state only affects the open panel, so the closed launcher still hydrates identically.
  const [saved] = useState(loadPersistedChat);

  const [phase, setPhase] = useState<Phase>(saved?.phase ?? "details");
  const [sessionId, setSessionId] = useState<string | null>(saved?.sessionId ?? null);
  const [details, setDetails] = useState<VisitorDetails>(
    saved?.details ?? { name: "", email: "", company: "" }
  );
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    saved?.messages?.length ? saved.messages : [greetingMessage()]
  );
  const [hasConversation, setHasConversation] = useState(saved?.hasConversation ?? false);
  const [lastActivity, setLastActivity] = useState(saved?.lastActivity ?? 0);
  const [endReason, setEndReason] = useState<EndReason>(saved?.endReason ?? "manual");

  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const snapshot: PersistedChat = {
      phase,
      sessionId,
      details,
      messages,
      hasConversation,
      lastActivity,
      endReason,
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }, [phase, sessionId, details, messages, hasConversation, lastActivity, endReason]);

  useEffect(() => {
    if (!listRef.current) return;
    if (phase === "details") {
      listRef.current.scrollTop = 0;
      return;
    }
    listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing, isOpen, phase]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  useEffect(() => {
    if (isOpen && phase === "chat" && !typing) inputRef.current?.focus({ preventScroll: true });
  }, [isOpen, phase, typing]);

  useEffect(() => {
    if (!isOpen || !window.matchMedia("(max-width: 639px)").matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  const appendBot = useCallback((msg: Omit<ChatMessage, "id" | "sender">) => {
    setMessages((prev) => [...prev, { id: newId(), sender: "bot", at: nowMs(), ...msg }]);
  }, []);

  const beginFeedback = useCallback((reason: EndReason) => {
    setEndReason(reason);
    setPhase("feedback");
  }, []);

  useEffect(() => {
    if (phase !== "chat" || !hasConversation) return;
    const remaining = IDLE_MS - (nowMs() - lastActivity);
    const timer = setTimeout(() => {
      setPhase("idle");
      appendBot({
        text: "Are you still there? Would you like to continue our conversation?",
        kind: "idle-prompt",
      });
    }, Math.max(0, remaining));
    return () => clearTimeout(timer);
  }, [phase, hasConversation, lastActivity, appendBot]);

  useEffect(() => {
    if (phase !== "idle") return;
    const timer = setTimeout(() => beginFeedback("inactive"), AUTO_END_MS);
    return () => clearTimeout(timer);
  }, [phase, beginFeedback]);

  const currentPage = () =>
    pageUri || (typeof window !== "undefined" ? window.location.pathname : "/");

  const startChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = details.name.trim();
    const email = details.email.trim();
    const company = details.company.trim();
    if (!name || !email || !company) {
      setDetailsError("Please fill in your name, email and company.");
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setDetailsError("Please enter a valid email address.");
      return;
    }

    setDetailsError(null);
    setStarting(true);
    try {
      const res = await fetch("/api/chat/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, pageUri: currentPage() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDetailsError(
          res.status < 500 && data.error
            ? data.error
            : "Sorry, we couldn't start the chat just now. Please try again in a moment."
        );
        return;
      }
      setSessionId(data.sessionId);
      setPhase("chat");
      setLastActivity(nowMs());
      appendBot({ text: data.text });
    } catch {
      setDetailsError("Sorry, we couldn't connect just now. Please check your connection and try again.");
    } finally {
      setStarting(false);
    }
  };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing || !sessionId) return;
    if (phase !== "chat" && phase !== "idle") return;

    setError(null);
    setPhase("chat");
    setHasConversation(true);
    setLastActivity(nowMs());
    setMessages((prev) => [...prev, { id: newId(), sender: "user", text: trimmed, at: nowMs() }]);
    setInput("");
    setTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, sessionId, pageUri: currentPage() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.code === "SESSION_REQUIRED" || data.code === "SESSION_ENDED") {
          setSessionId(null);
          setHasConversation(false);
          setPhase("details");
          appendBot({ text: "Your previous session has expired. Please confirm your details to continue." });
          return;
        }
        if (res.status === 429 || res.status === 400) {
          setError(data.error || "Please try again in a moment.");
          if (data.code !== "LIMIT_REACHED") setInput(trimmed);
          return;
        }
        throw new Error("Chat request failed.");
      }
      appendBot({
        text: data.text || "I can help with SaaSNova GTM programs and booking a call.",
        citations: data.citations || [],
        actions: data.actions || [],
      });
    } catch {
      appendBot({
        text: FRIENDLY_ERROR,
        actions: [
          { type: "book", label: "Book Strategy Session", href: CALENDLY_FALLBACK },
          { type: "support", label: "Support", href: "/support", path: "/support" },
          { type: "lead", label: "Contact", href: "/contact#send-message", path: "/contact#send-message" },
        ],
      });
    } finally {
      setTyping(false);
      setLastActivity(nowMs());
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  };

  const continueChat = () => {
    setPhase("chat");
    setLastActivity(nowMs());
    appendBot({ text: "Of course. How else may I help you today?" });
  };

  const submitFeedback = async (skip: boolean) => {
    if (!skip && rating === 0) return;
    setSubmittingFeedback(true);
    if (sessionId) {
      try {
        await fetch("/api/chat/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            rating: skip ? undefined : rating,
            comment: skip ? undefined : feedbackText.trim() || undefined,
            endReason,
          }),
        });
      } catch {
        // Feedback is best-effort; the visitor still sees the thank-you.
      }
    }
    const first = firstName(details.name);
    appendBot({
      text: skip
        ? `Thank you for chatting with SaaSNova${first ? `, ${first}` : ""}. Have a great day!`
        : `Thank you for your feedback${first ? `, ${first}` : ""}. It helps us serve you better. Have a great day!`,
    });
    setSubmittingFeedback(false);
    setPhase("ended");
  };

  const startNewChat = () => {
    setSessionId(null);
    setMessages([greetingMessage()]);
    setHasConversation(false);
    setRating(0);
    setHoverRating(0);
    setFeedbackText("");
    setError(null);
    setEndReason("manual");
    setPhase("details");
  };

  const toggleOpen = () => {
    if (!isOpen) {
      setShowConfetti(true);
      trackEvent("chatbot_open", { cta_text: "launcher" });
      setTimeout(() => setShowConfetti(false), 900);
      setIsOpen(true);
      return;
    }
    if ((phase === "chat" || phase === "idle") && hasConversation) {
      beginFeedback("closed");
      return;
    }
    setIsOpen(false);
  };

  const canEndChat = (phase === "chat" || phase === "idle") && hasConversation;
  const inputEnabled = phase === "chat" || phase === "idle";
  const showTopics = phase === "chat" && !hasConversation && !typing;
  const lastMessageId = messages[messages.length - 1]?.id;
  const activeRating = hoverRating || rating;
  const hasPreviousMessages = messages.some((msg) => msg.id !== "greeting");

  return (
    <aside aria-label="SaaSNova AI Assistant" data-ga-ignore-forms className="fixed bottom-5 right-5 z-50 sm:bottom-6 sm:right-6">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Chat with Spark"
          className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-white animate-rise sm:absolute sm:inset-auto sm:bottom-[4.75rem] sm:right-0 sm:h-[min(680px,calc(100dvh-8rem))] sm:w-[408px] sm:rounded-[28px] sm:border sm:border-slate-200/80 sm:shadow-[0_32px_90px_-16px_rgba(15,25,35,0.38)]"
        >
          <header className="relative shrink-0 overflow-hidden bg-[#070D1E] px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-4">
            <div className="pointer-events-none absolute -right-12 -top-20 h-44 w-44 rounded-full bg-[#FA0F9C]/30 blur-3xl" />
            <div className="pointer-events-none absolute -left-12 -top-16 h-40 w-40 rounded-full bg-[#008BF8]/30 blur-3xl" />
            <div className="relative flex items-center gap-3">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/[0.06] ring-1 ring-white/10">
                <NovaLiveBot size={40} isTyping={typing} idPrefix="spark-head" />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#070D1E] bg-emerald-400" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-[15px] font-bold leading-tight text-white">Spark</h2>
                <p className="mt-0.5 truncate text-[12px] text-slate-300">
                  {typing ? (
                    <span className="text-sky-300">Typing…</span>
                  ) : (
                    "Cloud GTM assistant"
                  )}
                </p>
              </div>
              {canEndChat && (
                <button
                  type="button"
                  onClick={() => beginFeedback("manual")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/[0.08] px-3 text-[12px] font-semibold text-slate-100 ring-1 ring-white/15 transition hover:bg-white/15 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  End chat
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize chat"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </div>
          </header>

          <div
            ref={listRef}
            className="flex-1 overflow-y-auto overscroll-contain bg-[#F6F8FB] px-4 pb-5 pt-4"
          >
            {phase === "details" ? (
              <div className="flex min-h-full flex-col justify-center py-2">
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#070D1E] shadow-[0_14px_30px_-12px_rgba(7,13,30,0.6)] ring-4 ring-white">
                    <NovaLiveBot size={46} idPrefix="spark-welcome" />
                  </div>
                  <h3 className="mt-3 font-display text-[19px] font-bold tracking-tight text-[#0F1923]">
                    Hi, I&apos;m Spark
                  </h3>
                  <p className="mt-1.5 max-w-[300px] text-[13px] leading-relaxed text-slate-500">
                    Your guide to cloud marketplace GTM on AWS, Azure and Google Cloud. Share a few details and
                    I&apos;ll tailor every answer to your team.
                  </p>
                </div>

                {hasPreviousMessages && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-[12px] text-amber-800 ring-1 ring-amber-100">
                    <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />
                    Your previous session expired. Confirm your details to continue.
                  </div>
                )}

                <form
                  onSubmit={startChat}
                  noValidate
                  className="mt-4 rounded-[22px] bg-white p-4 shadow-[0_10px_30px_-18px_rgba(15,25,35,0.35)] ring-1 ring-slate-200/70"
                >
                  <div className="space-y-3">
                    {(
                      [
                        {
                          key: "name",
                          label: "Full name",
                          type: "text",
                          placeholder: "Enter your full name",
                          autoComplete: "name",
                          Icon: User,
                        },
                        {
                          key: "email",
                          label: "Work email",
                          type: "email",
                          placeholder: "Enter your work email",
                          autoComplete: "email",
                          Icon: Mail,
                        },
                        {
                          key: "company",
                          label: "Company",
                          type: "text",
                          placeholder: "Enter your company name",
                          autoComplete: "organization",
                          Icon: Building2,
                        },
                      ] as const
                    ).map(({ key, label, type, placeholder, autoComplete, Icon }) => (
                      <label key={key} className="block">
                        <span className="mb-1.5 block text-[12px] font-semibold text-slate-600">{label}</span>
                        <span className="relative block">
                          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            type={type}
                            value={details[key]}
                            onChange={(e) => {
                              setDetails((d) => ({ ...d, [key]: e.target.value }));
                              if (detailsError) setDetailsError(null);
                            }}
                            placeholder={placeholder}
                            autoComplete={autoComplete}
                            className="h-11 w-full rounded-xl bg-[#F6F8FB] pl-10 pr-3 text-[16px] text-[#0F1923] outline-none ring-1 ring-slate-200 transition placeholder:text-slate-400 hover:ring-slate-300 focus:bg-white focus:ring-2 focus:ring-[#008BF8]/50 sm:text-[14px]"
                          />
                        </span>
                      </label>
                    ))}
                  </div>

                  {detailsError && (
                    <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-[12px] text-rose-700">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {detailsError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={starting}
                    className="btn-gradient group mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl text-[14px] font-bold text-white disabled:opacity-60"
                  >
                    <span className="relative z-10 inline-flex items-center gap-2">
                      {starting ? "Starting…" : "Start conversation"}
                      {!starting && (
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      )}
                    </span>
                  </button>
                </form>

                <p className="mt-3.5 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  Used only to tailor answers and follow up with you.
                </p>
              </div>
            ) : (
              <>
                {messages
                  .filter((msg) => msg.id !== "greeting")
                  .map((msg, index, visible) => {
                    const prev = visible[index - 1];
                    const next = visible[index + 1];
                    const isBot = msg.sender === "bot";
                    const firstInGroup = prev?.sender !== msg.sender;
                    const lastInGroup = next?.sender !== msg.sender;
                    const time = formatTime(msg.at);
                    const bookActions = msg.actions?.filter((a) => a.type === "book") ?? [];
                    const pageLinks = uniquePageLinks(msg.actions);
                    const references = referenceLinks(msg.actions);
                    const listings = marketplaceLinks(msg.actions);

                    return (
                      <div
                        key={msg.id}
                        className={`flex items-start gap-2 ${firstInGroup ? "mt-4 first:mt-0" : "mt-1.5"} ${
                          isBot ? "justify-start" : "justify-end"
                        }`}
                      >
                        {isBot && (
                          <div className="w-7 shrink-0">
                            {firstInGroup && (
                              <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-[#070D1E] ring-2 ring-white">
                                <NovaLiveBot size={26} isStatic idPrefix="spark-msg" />
                              </div>
                            )}
                          </div>
                        )}

                        <div
                          className={`flex min-w-0 max-w-[84%] flex-col gap-2 ${isBot ? "items-start" : "items-end"}`}
                        >
                          <div
                            className={`rounded-[20px] px-3.5 py-2.5 ${
                              isBot
                                ? `bg-white text-slate-700 shadow-[0_1px_2px_rgba(15,25,35,0.05)] ring-1 ring-slate-200/70 ${firstInGroup ? "rounded-tl-md" : ""}`
                                : `bg-gradient-to-br from-[#008BF8] to-[#0A63E0] text-white shadow-[0_6px_16px_-6px_rgba(0,139,248,0.55)] ${firstInGroup ? "rounded-tr-md" : ""}`
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words text-[14px] leading-[1.55]">
                              {isBot ? renderText(msg.text) : msg.text}
                            </p>

                            {isBot && pageLinks.length > 0 && (
                              <div className="mt-3 rounded-2xl bg-[#F3F8FE] p-3 ring-1 ring-[#008BF8]/10">
                                <p className="text-[12.5px] font-semibold text-[#0F1923]">
                                  For more details, please visit:
                                </p>
                                <ul className="mt-2 space-y-1.5">
                                  {pageLinks.map((link) => (
                                    <li key={link.href}>
                                      <Link
                                        href={link.href}
                                        onClick={() => {
                                          if (!link.external) {
                                            setLastActivity(nowMs());
                                            setIsOpen(false);
                                          }
                                        }}
                                        target={link.external ? "_blank" : undefined}
                                        rel={link.external ? "noopener noreferrer" : undefined}
                                        className="group flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-[13px] font-semibold text-[#0070CC] ring-1 ring-slate-200/80 transition hover:ring-[#008BF8]/50"
                                      >
                                        <span className="min-w-0">{link.label}</span>
                                        {link.external ? (
                                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                        ) : (
                                          <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                                        )}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {isBot && listings.length > 0 && (
                              <div className="mt-3 rounded-2xl bg-[#F3F8FE] p-3 ring-1 ring-[#008BF8]/10">
                                <p className="text-[12.5px] font-semibold text-[#0F1923]">
                                  View on AWS Marketplace:
                                </p>
                                <ul className="mt-2 space-y-1.5">
                                  {listings.map((listing) => (
                                    <li key={listing.href}>
                                      <a
                                        href={listing.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-[13px] font-semibold text-[#0070CC] ring-1 ring-slate-200/80 transition hover:ring-[#008BF8]/50"
                                      >
                                        <span className="min-w-0">{listing.label}</span>
                                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                      </a>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {isBot && references.length > 0 && (
                              <div className="mt-3 rounded-2xl bg-amber-50/60 p-3 ring-1 ring-amber-200/60">
                                <p className="text-[12.5px] font-semibold text-[#0F1923]">
                                  Official AWS documentation:
                                </p>
                                <ul className="mt-2 space-y-1.5">
                                  {references.map((ref) => (
                                    <li key={ref.href}>
                                      <a
                                        href={ref.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-[13px] font-semibold text-slate-700 ring-1 ring-slate-200/80 transition hover:ring-amber-300"
                                      >
                                        <span className="min-w-0">{ref.label}</span>
                                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                                      </a>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>

                          {msg.kind === "idle-prompt" && phase === "idle" && msg.id === lastMessageId && (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={continueChat}
                                className="btn-gradient rounded-full px-4 py-2 text-[12px] font-bold text-white"
                              >
                                <span className="relative z-10">Continue chatting</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => beginFeedback("manual")}
                                className="rounded-full bg-white px-4 py-2 text-[12px] font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:ring-slate-300"
                              >
                                End chat
                              </button>
                            </div>
                          )}

                          {bookActions.map((action) => (
                            <Link
                              key={`${action.type}-${action.label}`}
                              href={action.href || CALENDLY_FALLBACK}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-gradient btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-[13px] font-bold text-white"
                            >
                              <span className="relative z-10 inline-flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                {action.label}
                              </span>
                            </Link>
                          ))}

                          {lastInGroup && time && (
                            <span className="px-1 text-[10.5px] text-slate-400">
                              {isBot ? `Spark · ${time}` : time}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                {typing && (
                  <div className="mt-4 flex items-start gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#070D1E] ring-2 ring-white">
                      <NovaLiveBot size={26} isStatic idPrefix="spark-msg" />
                    </div>
                    <div
                      className="flex items-center gap-1 rounded-[20px] rounded-tl-md bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,25,35,0.05)] ring-1 ring-slate-200/70"
                      aria-label="Spark is typing"
                    >
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#008BF8]/70 [animation-delay:0ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#7B5CF5]/70 [animation-delay:150ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#FA0F9C]/70 [animation-delay:300ms]" />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="ml-9 mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-[12px] text-rose-700 ring-1 ring-rose-100">
                    <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />
                    {error}
                  </div>
                )}

                {showTopics && (
                  <div className="mt-4 overflow-hidden rounded-[20px] bg-white shadow-[0_10px_30px_-20px_rgba(15,25,35,0.35)] ring-1 ring-slate-200/70">
                    <p className="border-b border-slate-100 px-4 pb-2.5 pt-3 text-[12px] font-semibold text-slate-500">
                      Suggested questions
                    </p>
                    <ul className="divide-y divide-slate-100">
                      {POPULAR_TOPICS.map((topic) => (
                        <li key={topic.label}>
                          <button
                            type="button"
                            onClick={() => void send(topic.prompt)}
                            className="group flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#F3F8FE]"
                          >
                            <span className="min-w-0 flex-1 text-[13.5px] leading-snug text-slate-700 group-hover:text-[#0070CC]">
                              {topic.prompt}
                            </span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#008BF8]" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {phase === "feedback" && (
                  <div className="mt-5 rounded-[20px] bg-white p-5 text-center shadow-[0_1px_2px_rgba(15,25,35,0.05)] ring-1 ring-slate-200/70">
                    <p className="text-[15px] font-semibold text-[#0F1923]">How was your chat with Spark?</p>
                    <p className="mt-1 text-[12px] text-slate-500">Your rating helps us improve.</p>
                    <div className="mt-3 flex justify-center gap-1" onMouseLeave={() => setHoverRating(0)}>
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRating(value)}
                          onMouseEnter={() => setHoverRating(value)}
                          aria-label={`${value} star${value > 1 ? "s" : ""}`}
                          aria-pressed={rating === value}
                          className="rounded-lg p-1 transition hover:scale-110"
                        >
                          <Star
                            className={`h-8 w-8 transition ${
                              value <= activeRating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <p className="mt-1 h-4 text-[12px] font-semibold text-amber-600">
                      {RATING_LABELS[activeRating]}
                    </p>
                    <textarea
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Enter your feedback (optional)"
                      rows={3}
                      maxLength={1000}
                      className="mt-3 w-full resize-none rounded-xl bg-[#F6F8FB] px-3.5 py-2.5 text-left text-[16px] text-[#0F1923] outline-none ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#008BF8]/50 sm:text-[13px]"
                    />
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        disabled={submittingFeedback}
                        onClick={() => void submitFeedback(true)}
                        className="h-11 rounded-xl px-4 text-[13px] font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
                      >
                        Skip
                      </button>
                      <button
                        type="button"
                        disabled={rating === 0 || submittingFeedback}
                        onClick={() => void submitFeedback(false)}
                        className="btn-gradient h-11 flex-1 rounded-xl text-[13px] font-bold text-white disabled:opacity-40"
                      >
                        <span className="relative z-10">{submittingFeedback ? "Sending…" : "Submit feedback"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {phase === "ended" ? (
            <div className="shrink-0 space-y-2 border-t border-slate-200/70 bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
              <button
                type="button"
                onClick={startNewChat}
                className="btn-gradient inline-flex h-11 w-full items-center justify-center rounded-xl text-[13px] font-bold text-white"
              >
                <span className="relative z-10 inline-flex items-center gap-2">
                  <RotateCcw className="h-4 w-4" />
                  Start a new chat
                </span>
              </button>
              <Link
                href={CALENDLY_FALLBACK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[13px] font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:text-[#0070CC] hover:ring-[#008BF8]/40"
              >
                <Calendar className="h-4 w-4" />
                Book a strategy call
              </Link>
            </div>
          ) : phase === "details" ? null : (
            <form
              onSubmit={handleSend}
              className="shrink-0 border-t border-slate-200/70 bg-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3"
            >
              <div
                className={`flex items-end gap-2 rounded-[22px] bg-[#F3F6FA] p-1.5 pl-4 ring-1 ring-slate-200/60 transition focus-within:bg-white focus-within:ring-2 focus-within:ring-[#008BF8]/40 ${
                  inputEnabled ? "" : "opacity-60"
                }`}
              >
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    setLastActivity(nowMs());
                  }}
                  onKeyDown={handleComposerKeyDown}
                  disabled={!inputEnabled}
                  maxLength={1500}
                  aria-label="Message Spark"
                  placeholder={phase === "feedback" ? "This chat has ended" : "Type your question…"}
                  className="max-h-[120px] min-w-0 flex-1 resize-none bg-transparent py-2 text-[16px] leading-6 text-[#0F1923] outline-none placeholder:text-slate-400 disabled:cursor-not-allowed sm:text-[14px]"
                />
                <button
                  type="submit"
                  disabled={!inputEnabled || !input.trim() || typing}
                  aria-label="Send message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#008BF8] to-[#FA0F9C] text-white shadow-[0_6px_14px_-4px_rgba(250,15,156,0.5)] transition enabled:hover:scale-105 disabled:from-slate-300 disabled:to-slate-300 disabled:shadow-none"
                >
                  <ArrowUp className="h-[18px] w-[18px]" strokeWidth={2.5} />
                </button>
              </div>
              <p className="mt-2 text-center text-[10.5px] text-slate-400">
                Spark is AI and can make mistakes.{" "}
                <Link
                  href={CALENDLY_FALLBACK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-slate-500 underline-offset-2 hover:text-[#0070CC] hover:underline"
                >
                  Talk to a human
                </Link>
              </p>
            </form>
          )}
        </div>
      )}

      <div className={`relative flex-col items-center justify-end gap-1.5 ${isOpen ? "hidden sm:flex" : "flex"}`}>
        {showConfetti && (
          <div className="pointer-events-none absolute -inset-6 z-30 flex items-center justify-center">
            <span className="absolute -top-2 left-2 h-2.5 w-2.5 rotate-12 rounded-sm bg-pink-400 animate-ping" />
            <span className="absolute -top-4 right-3 h-3 w-3 rounded-full bg-cyan-400 animate-ping delay-75" />
            <span className="absolute bottom-2 -left-3 h-2 w-2 rounded-full bg-violet-400 animate-ping delay-100" />
            <span className="absolute -bottom-2 right-1 h-2.5 w-2.5 rotate-45 rounded-sm bg-amber-400 animate-ping delay-150" />
          </div>
        )}

        <button
          onClick={toggleOpen}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="group relative flex items-center justify-center p-1 select-none transition-all duration-300 hover:scale-110 active:scale-95"
          aria-label={isOpen ? "Close GTM Assistant" : "Open GTM Assistant"}
          aria-expanded={isOpen}
        >
          {isOpen ? (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#070D1E] text-white shadow-xl border border-white/20">
              <X className="h-6 w-6 text-white transition-transform duration-200 group-hover:rotate-90" />
            </div>
          ) : (
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#008BF8]/25 to-[#FA0F9C]/25 blur-xl scale-125" />
              <div className="relative z-10 filter drop-shadow-[0_12px_24px_rgba(15,23,42,0.25)]">
                <NovaLiveBot size={72} isTyping={typing} isHovered={isHovered} />
              </div>
              <span className="absolute right-0 top-0 z-20 flex h-3.5 w-3.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-white shadow-sm" />
              </span>
            </div>
          )}
        </button>

        {!isOpen && (
          <button
            onClick={() => {
              trackEvent("chatbot_open", { cta_text: "bubble" });
              setIsOpen(true);
            }}
            className="group/bubble relative mt-2 w-max max-w-[195px] select-none text-center transition-all duration-300 hover:scale-105 active:scale-95"
            aria-label="Open chat with Spark"
          >
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#008BF8] to-[#FA0F9C] opacity-25 blur-md transition-opacity duration-300 group-hover/bubble:opacity-55" />
            <div className="relative rounded-2xl bg-gradient-to-r from-[#008BF8]/70 to-[#FA0F9C]/70 p-[1.5px] shadow-[0_8px_24px_rgba(15,23,42,0.18)]">
              <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-l border-t border-sky-400/70 bg-[#070D1E]" />
              <div className="relative flex flex-col items-center rounded-[14px] bg-[#070D1E]/95 px-3.5 py-2 backdrop-blur-xl">
                <p className="text-[11.5px] font-semibold leading-snug text-slate-200">
                  <span className="font-bold text-white">I&apos;m Spark!</span>
                  <span className="block text-[11px] font-normal text-slate-300">
                    Have questions?
                  </span>
                  <span className="mt-0.5 inline-block bg-gradient-to-r from-[#FA0F9C] to-[#008BF8] bg-clip-text text-[11px] font-bold text-transparent">
                    Let&apos;s speak &rarr;
                  </span>
                </p>
              </div>
            </div>
          </button>
        )}
      </div>
    </aside>
  );
}
