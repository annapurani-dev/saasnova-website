"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  Bot,
  Brain,
  CheckCircle2,
  Eye,
  FileCode2,
  FileText,
  Globe,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  ChatSessionItem,
  ChatSessionReviewStatus,
  KnowledgeDocumentItem,
  LeadInquiryItem,
  LeadStatus,
  RAGKnowledgeState,
} from "@/types/admin";
import AdminAiAnalyticsView from "@/components/admin/AdminAiAnalyticsView";
import AdminChatSessionsView from "@/components/admin/AdminChatSessionsView";
import AdminChatLeadsView from "@/components/admin/AdminChatLeadsView";

export type AiSubTab = "ai-analytics" | "chat-logs" | "chat-leads" | "rag-indexer";

interface AdminAiWorkspaceProps {
  activeSubTab: AiSubTab;
  onSelectSubTab: (tab: AiSubTab) => void;
  ragState: RAGKnowledgeState;
  isIndexing: boolean;
  onTriggerReindex: () => void;
  onRefreshData?: () => Promise<void> | void;
  knowledgeTitle: string;
  onChangeKnowledgeTitle: (val: string) => void;
  knowledgeFilename: string;
  onChangeKnowledgeFilename: (val: string) => void;
  knowledgeContent: string;
  onChangeKnowledgeContent: (val: string) => void;
  isUploadingKnowledge: boolean;
  onUploadKnowledgeDoc: (file?: File | null) => Promise<boolean> | void;
  onDeleteKnowledgeDoc?: (docId: string) => Promise<void> | void;
  chatSessions: ChatSessionItem[];
  selectedChatSession: ChatSessionItem | null;
  onSelectChatSession: (session: ChatSessionItem) => void;
  onUpdateChatSessionTriage?: (
    id: string,
    updates: { reviewStatus?: ChatSessionReviewStatus; reviewNotes?: string }
  ) => Promise<void> | void;
  onDeleteChatSession?: (id: string) => Promise<void> | void;
  leads: LeadInquiryItem[];
  onUpdateLead: (id: string, updates: { status?: LeadStatus }) => Promise<void> | void;
  onExportCSV: (data: object[], filename: string) => void;
}

type AssetSourceFilter = "all" | "website" | "uploaded";

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function formatReadableDate(iso: string | null | undefined): string {
  if (!iso || iso === "Never") return "Not synced yet";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function filenameToTitle(filename: string): string {
  return filename
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function slugifyQuestionFilename(question: string): string {
  const base = question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  return `${base || "faq-answer"}.md`;
}

export default function AdminAiWorkspace({
  activeSubTab,
  onSelectSubTab,
  ragState,
  isIndexing,
  onTriggerReindex,
  onRefreshData,
  knowledgeTitle,
  onChangeKnowledgeTitle,
  knowledgeFilename,
  onChangeKnowledgeFilename,
  knowledgeContent,
  onChangeKnowledgeContent,
  isUploadingKnowledge,
  onUploadKnowledgeDoc,
  onDeleteKnowledgeDoc,
  chatSessions,
  selectedChatSession,
  onSelectChatSession,
  onUpdateChatSessionTriage,
  onDeleteChatSession,
  leads,
  onUpdateLead,
  onExportCSV,
}: AdminAiWorkspaceProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<AssetSourceFilter>("all");
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedBinaryFile, setSelectedBinaryFile] = useState<File | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Analytics -> Sessions filter bridge
  const [sessionIdFilter, setSessionIdFilter] = useState<string[] | null>(null);
  const [sessionFilterLabel, setSessionFilterLabel] = useState<string | null>(null);

  // Inspect document drawer state
  const [inspectedDoc, setInspectedDoc] = useState<{
    meta: KnowledgeDocumentItem;
    content: string;
    loading: boolean;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const documents = useMemo(() => ragState.documents ?? [], [ragState.documents]);
  const chatLeadCount = useMemo(
    () => new Set(chatSessions.map((s) => s.leadEmail?.trim().toLowerCase()).filter(Boolean)).size,
    [chatSessions]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (uploadModalOpen && !isUploadingKnowledge) setUploadModalOpen(false);
        else if (inspectedDoc) setInspectedDoc(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [uploadModalOpen, isUploadingKnowledge, inspectedDoc]);

  const counts = useMemo(() => {
    let website = 0;
    let uploaded = 0;
    for (const d of documents) {
      if (d.source === "website") website++;
      else uploaded++;
    }
    return { all: documents.length, website, uploaded };
  }, [documents]);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (sourceFilter === "website" && doc.source !== "website") return false;
      if (sourceFilter === "uploaded" && doc.source === "website") return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        (doc.pageUrl || "").toLowerCase().includes(q) ||
        doc.s3Key.toLowerCase().includes(q)
      );
    });
  }, [documents, sourceFilter, searchQuery]);

  const handleRefresh = async () => {
    if (!onRefreshData || isRefreshing) return;
    setIsRefreshing(true);
    try {
      await onRefreshData();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleFileChosen = async (file: File) => {
    setUploadError(null);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const textExts = new Set(["md", "txt", "csv", "json", "html", "yml", "yaml"]);
    const officeExts = new Set(["doc", "docx", "ppt", "pptx"]);

    if (officeExts.has(ext)) {
      const maxOfficeBytes = 10 * 1024 * 1024;
      if (file.size > maxOfficeBytes) {
        setUploadError("Please upload Word or PowerPoint files up to 10 MB.");
        return;
      }
      setSelectedBinaryFile(file);
      if (!knowledgeTitle.trim()) {
        onChangeKnowledgeTitle(filenameToTitle(file.name));
      }
      onChangeKnowledgeFilename(file.name);
      onChangeKnowledgeContent("");
      return;
    }

    const maxBytes = 250 * 1024;
    if (file.size > maxBytes) {
      setUploadError("Please upload text/markdown documents up to 250 KB.");
      return;
    }

    if (!textExts.has(ext) && !file.type.startsWith("text/")) {
      setUploadError(
        "Unsupported file format. Please upload .md, .txt, .csv, .json, Word (.doc, .docx), or PowerPoint (.ppt, .pptx)."
      );
      return;
    }

    try {
      const text = await file.text();
      if (!text.trim()) {
        setUploadError("The selected file is empty.");
        return;
      }
      setSelectedBinaryFile(null);
      if (!knowledgeTitle.trim()) {
        onChangeKnowledgeTitle(filenameToTitle(file.name));
      }
      onChangeKnowledgeFilename(file.name);
      onChangeKnowledgeContent(text);
    } catch {
      setUploadError("Unable to read text content from that file.");
    }
  };

  const handleOpenUploadModal = () => {
    setUploadError(null);
    setSelectedBinaryFile(null);
    setUploadModalOpen(true);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (!knowledgeTitle.trim()) {
      setUploadError("Document title is required.");
      return;
    }
    if (!selectedBinaryFile && !knowledgeContent.trim()) {
      setUploadError("Please choose a document file or paste text content.");
      return;
    }

    const ok = await onUploadKnowledgeDoc(selectedBinaryFile);
    if (ok !== false) {
      setSelectedBinaryFile(null);
      setUploadModalOpen(false);
    }
  };

  const handleInspectDoc = async (doc: KnowledgeDocumentItem) => {
    setInspectedDoc({ meta: doc, content: "", loading: true });
    try {
      const res = await fetch(`/api/admin/rag/${encodeURIComponent(doc.id)}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      setInspectedDoc({
        meta: doc,
        content:
          typeof data?.document?.content === "string" && data.document.content
            ? data.document.content
            : "Document preview is stored externally in S3 Bedrock KB or not yet generated locally.",
        loading: false,
      });
    } catch {
      setInspectedDoc({
        meta: doc,
        content: "Unable to load document preview.",
        loading: false,
      });
    }
  };

  const handleInspectFilteredSessions = (sessionIds: string[], label: string) => {
    setSessionIdFilter(sessionIds);
    setSessionFilterLabel(label);
    const firstMatch = chatSessions.find((s) => sessionIds.includes(s.id));
    if (firstMatch) onSelectChatSession(firstMatch);
    onSelectSubTab("chat-logs");
  };

  const handleCreateDocFromQuestion = (questionText: string, topic: string) => {
    onChangeKnowledgeTitle(`FAQ: ${questionText}`);
    onChangeKnowledgeFilename(slugifyQuestionFilename(questionText));
    onChangeKnowledgeContent(
      `# ${questionText}\n\n**Topic:** ${topic}\n\n## Answer\nWrite the clear, accurate answer Spark AI should give when visitors ask this question.\n`
    );
    setUploadError(null);
    onSelectSubTab("rag-indexer");
    setUploadModalOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* Ordered Sub-Tabs: 1. Analytics -> 2. Sessions -> 3. Knowledge */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200/80">
        <button
          type="button"
          onClick={() => onSelectSubTab("ai-analytics")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-semibold whitespace-nowrap transition border-b-2 -mb-px cursor-pointer ${
            activeSubTab === "ai-analytics"
              ? "border-[#008BF8] text-[#008BF8] bg-white"
              : "border-transparent text-slate-500 hover:text-[#0F1923] hover:bg-white/60"
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Analytics &amp; Insights</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectSubTab("chat-logs")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-semibold whitespace-nowrap transition border-b-2 -mb-px cursor-pointer ${
            activeSubTab === "chat-logs"
              ? "border-[#008BF8] text-[#008BF8] bg-white"
              : "border-transparent text-slate-500 hover:text-[#0F1923] hover:bg-white/60"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Chatbot Sessions</span>
          {chatSessions.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 leading-none">
              {chatSessions.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelectSubTab("chat-leads")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-semibold whitespace-nowrap transition border-b-2 -mb-px cursor-pointer ${
            activeSubTab === "chat-leads"
              ? "border-[#008BF8] text-[#008BF8] bg-white"
              : "border-transparent text-slate-500 hover:text-[#0F1923] hover:bg-white/60"
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          <span>Chatbot Leads</span>
          {chatLeadCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FA0F9C]/12 text-[#FA0F9C] leading-none">
              {chatLeadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelectSubTab("rag-indexer")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-semibold whitespace-nowrap transition border-b-2 -mb-px cursor-pointer ${
            activeSubTab === "rag-indexer"
              ? "border-[#008BF8] text-[#008BF8] bg-white"
              : "border-transparent text-slate-500 hover:text-[#0F1923] hover:bg-white/60"
          }`}
        >
          <Brain className="w-3.5 h-3.5" />
          <span>Knowledge Base</span>
          {documents.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#008BF8]/10 text-[#008BF8] leading-none">
              {documents.length}
            </span>
          )}
        </button>
      </div>

      {/* 1. ANALYTICS & REPEATED QUESTIONS */}
      {activeSubTab === "ai-analytics" && (
        <AdminAiAnalyticsView
          chatSessions={chatSessions}
          isRefreshing={isRefreshing}
          onRefresh={handleRefresh}
          onInspectSessions={handleInspectFilteredSessions}
          onCreateDocFromQuestion={handleCreateDocFromQuestion}
        />
      )}

      {/* 2. CHATBOT SESSIONS */}
      {activeSubTab === "chat-logs" && (
        <AdminChatSessionsView
          chatSessions={chatSessions}
          selectedChatSession={selectedChatSession}
          onSelectChatSession={onSelectChatSession}
          sessionIdFilter={sessionIdFilter}
          sessionFilterLabel={sessionFilterLabel}
          onClearSessionIdFilter={() => {
            setSessionIdFilter(null);
            setSessionFilterLabel(null);
          }}
          isRefreshing={isRefreshing}
          onRefresh={handleRefresh}
          onUpdateSessionTriage={onUpdateChatSessionTriage}
          onDeleteSession={onDeleteChatSession}
          onCreateDocFromQuestion={handleCreateDocFromQuestion}
        />
      )}

      {activeSubTab === "chat-leads" && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#0F1923] tracking-tight">
                Chatbot Leads
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Everyone who shared their details with Spark, grouped by email, with their conversations and outcomes.
              </p>
            </div>
            {onRefreshData && (
              <button
                type="button"
                onClick={() => void handleRefresh()}
                disabled={isRefreshing}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg bg-white hover:bg-[#F5F7FB] border border-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer disabled:opacity-60 self-start sm:self-auto"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isRefreshing ? "animate-spin text-[#008BF8]" : ""}`} />
                <span>Refresh</span>
              </button>
            )}
          </div>
          <AdminChatLeadsView
            chatSessions={chatSessions}
            leads={leads}
            onUpdateLead={onUpdateLead}
            onExportCSV={onExportCSV}
            onOpenTranscript={(session) => {
              setSessionIdFilter(null);
              setSessionFilterLabel(null);
              onSelectChatSession(session);
              onSelectSubTab("chat-logs");
            }}
          />
        </div>
      )}

      {/* 3. BOT KNOWLEDGE BASE */}
      {activeSubTab === "rag-indexer" && (
        <div className="space-y-5">
          {/* Header & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#0F1923] tracking-tight">
                Bot Knowledge Base
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                View every website asset and uploaded document powering Spark AI, or add new knowledge docs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={handleOpenUploadModal}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-semibold transition cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Upload Document</span>
              </button>

              <button
                type="button"
                disabled={isIndexing}
                onClick={onTriggerReindex}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-white hover:bg-[#F5F7FB] border border-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-slate-500 ${
                    isIndexing ? "animate-spin text-[#008BF8]" : ""
                  }`}
                />
                <span>{isIndexing ? "Re-Indexing..." : "Trigger Site Re-Index"}</span>
              </button>
            </div>
          </div>

          {(ragState.lastError || ragState.vectorDbStatus === "stale") && (
            <div
              className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs ${
                ragState.lastError
                  ? "bg-rose-50 border-rose-200 text-rose-800"
                  : "bg-amber-50 border-amber-200 text-amber-900"
              }`}
            >
              <div className="flex items-start gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="font-semibold">
                    {ragState.lastError
                      ? "Knowledge Base Sync Issue"
                      : "Knowledge Base Needs Re-Index"}
                  </p>
                  <p className="text-[11px] opacity-90 break-words">
                    {ragState.lastError ||
                      "New or updated knowledge assets are waiting to be synced to Amazon Bedrock."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isIndexing}
                onClick={onTriggerReindex}
                className="shrink-0 h-8 px-3 rounded-lg bg-white border border-current/20 font-semibold hover:bg-white/80 transition cursor-pointer disabled:opacity-50"
              >
                {isIndexing ? "Re-Indexing..." : "Trigger Site Re-Index"}
              </button>
            </div>
          )}

          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-xl bg-white border border-slate-200/85 space-y-1">
              <span className="text-[11px] font-medium text-slate-500">
                Bot Knowledge Assets
              </span>
              <div className="text-2xl font-bold text-[#0F1923]">
                {documents.length}
              </div>
              <p className="text-[11px] text-slate-500">
                {counts.website} website · {counts.uploaded} uploaded doc
                {counts.uploaded === 1 ? "" : "s"}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200/85 space-y-1">
              <span className="text-[11px] font-medium text-slate-500">
                Knowledge Status
              </span>
              <div className="flex items-center gap-2 pt-0.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    ragState.vectorDbStatus === "synced"
                      ? "bg-emerald-500"
                      : ragState.vectorDbStatus === "indexing"
                      ? "bg-amber-500 animate-pulse"
                      : "bg-amber-500"
                  }`}
                />
                <span className="text-sm font-bold text-[#0F1923] capitalize">
                  {ragState.vectorDbStatus === "stale"
                    ? "Needs Re-Sync"
                    : ragState.vectorDbStatus}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {ragState.bedrockKbId
                  ? "Amazon Bedrock Knowledge Base"
                  : "Database & Local RAG Grounding"}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200/85 space-y-1">
              <span className="text-[11px] font-medium text-slate-500">
                Last Website Sync
              </span>
              <div className="text-sm font-bold text-[#0F1923] pt-0.5">
                {formatReadableDate(ragState.lastIndexedAt)}
              </div>
              <p className="text-[11px] text-slate-500">
                {ragState.totalPages} published site routes indexed
              </p>
            </div>
          </div>

          {/* Search & Source Filters */}
          <div className="bg-white rounded-xl border border-slate-200/85 p-3 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search bot assets by title, page route, or file..."
                  className="w-full h-9 pl-9 pr-8 rounded-lg border border-slate-200 bg-[#F5F7FB]/60 focus:bg-white focus:border-[#008BF8] focus:outline-hidden text-xs text-slate-800 placeholder:text-slate-400 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {onRefreshData && (
                <button
                  type="button"
                  onClick={() => void handleRefresh()}
                  disabled={isRefreshing}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer self-start sm:self-auto"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${isRefreshing ? "animate-spin text-[#008BF8]" : ""}`}
                  />
                  <span>Refresh List</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pt-1 border-t border-slate-100">
              {(
                [
                  { id: "all", label: `All Assets (${counts.all})` },
                  { id: "website", label: `Website Content (${counts.website})` },
                  { id: "uploaded", label: `Uploaded Docs (${counts.uploaded})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setSourceFilter(pill.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    sourceFilter === pill.id
                      ? "bg-[#008BF8] text-white"
                      : "bg-[#F5F7FB] hover:bg-slate-200/60 text-slate-600"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Knowledge Assets List */}
          <div className="bg-white rounded-xl border border-slate-200/85 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F7FB] border-b border-slate-200/80 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-3 px-4">Asset Name</th>
                    <th className="py-3 px-4">Source</th>
                    <th className="py-3 px-4">Size</th>
                    <th className="py-3 px-4">Last Updated</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDocs.map((doc) => {
                    const isWebsite = doc.source === "website";
                    return (
                      <tr
                        key={doc.id}
                        onClick={() => void handleInspectDoc(doc)}
                        className="hover:bg-[#F5F7FB]/80 transition cursor-pointer"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                isWebsite
                                  ? "bg-[#008BF8]/10 text-[#008BF8]"
                                  : "bg-[#FA0F9C]/10 text-[#FA0F9C]"
                              }`}
                            >
                              {isWebsite ? (
                                <Globe className="w-3.5 h-3.5" />
                              ) : (
                                <FileText className="w-3.5 h-3.5" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#0F1923] truncate">
                                {doc.title}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate max-w-md">
                                {doc.pageUrl || doc.s3Key}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                              isWebsite
                                ? "bg-sky-50 text-[#008BF8]"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {isWebsite ? "Website" : "Uploaded Doc"}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                          {formatBytes(doc.byteSize)}
                        </td>

                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                          {formatReadableDate(doc.lastSyncedAt)}
                        </td>

                        <td
                          className="py-3 px-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void handleInspectDoc(doc)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-600 hover:text-[#008BF8] hover:bg-sky-50 font-semibold cursor-pointer transition"
                              title="Inspect document content"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>

                            {onDeleteKnowledgeDoc &&
                              (confirmDeleteId === doc.id ? (
                                <div className="inline-flex items-center gap-1 ml-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setConfirmDeleteId(null);
                                      void onDeleteKnowledgeDoc(doc.id);
                                    }}
                                    className="px-2 py-1 rounded bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-1 rounded border border-slate-200 text-slate-600 text-[11px] font-semibold cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(doc.id)}
                                  aria-label={`Delete ${doc.title}`}
                                  className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredDocs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center">
                        <FileCode2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm font-semibold text-slate-700">
                          {documents.length === 0
                            ? "No indexed knowledge assets yet"
                            : "No matching knowledge assets"}
                        </p>
                        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                          {documents.length === 0
                            ? "Sync your live website pages or upload company markdown/text docs so Spark AI can answer from them."
                            : "Try clearing your search or switching the source filter."}
                        </p>
                        {documents.length === 0 && (
                          <div className="mt-4 flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={onTriggerReindex}
                              className="h-8 px-3.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              Trigger Site Re-Index
                            </button>
                            <button
                              type="button"
                              onClick={handleOpenUploadModal}
                              className="h-8 px-3.5 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-semibold cursor-pointer"
                            >
                              Upload Document
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Upload Knowledge Document Modal */}
      {uploadModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !isUploadingKnowledge && setUploadModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#008BF8]/10 text-[#008BF8] flex items-center justify-center">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#0F1923]">
                    Upload Document to Chatbot Knowledge
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Upload Markdown/text, Word (.doc, .docx), or PowerPoint (.ppt, .pptx) files, or paste notes directly.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isUploadingKnowledge}
                onClick={() => {
                  setSelectedBinaryFile(null);
                  setUploadModalOpen(false);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-5 space-y-4">
              {uploadError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {uploadError}
                </div>
              )}

              {/* Drag & Drop File Upload */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) void handleFileChosen(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
                  isDragging
                    ? "border-[#008BF8] bg-[#008BF8]/5"
                    : "border-slate-200 hover:border-[#008BF8]/60 bg-slate-50/70"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".md,.txt,.csv,.json,.yml,.yaml,.doc,.docx,.ppt,.pptx,text/markdown,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleFileChosen(file);
                    e.target.value = "";
                  }}
                />
                <Upload className="w-5 h-5 text-[#008BF8] mx-auto mb-1.5" />
                <p className="text-xs font-semibold text-slate-700">
                  Click to choose a file or drag &amp; drop here
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Supports .md, .txt, .csv, .json (250 KB) and Word (.doc, .docx) / PowerPoint (.ppt, .pptx) up to 10 MB
                </p>
              </div>

              {selectedBinaryFile && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-[#008BF8] shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">
                        {selectedBinaryFile.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {formatBytes(selectedBinaryFile.size)} · Ready to extract text &amp; sync to Bedrock Knowledge Base
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedBinaryFile(null)}
                    className="text-[11px] font-semibold text-slate-600 hover:text-rose-600 shrink-0 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Document Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={knowledgeTitle}
                    onChange={(e) => onChangeKnowledgeTitle(e.target.value)}
                    placeholder="Enter document title"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 focus:border-[#008BF8] focus:outline-hidden text-xs text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Filename
                  </label>
                  <input
                    type="text"
                    value={knowledgeFilename}
                    onChange={(e) => onChangeKnowledgeFilename(e.target.value)}
                    placeholder="company-overview.md"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 focus:border-[#008BF8] focus:outline-hidden text-xs font-mono text-slate-800"
                  />
                </div>
              </div>

              {!selectedBinaryFile && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Document Content <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={8}
                    value={knowledgeContent}
                    onChange={(e) => onChangeKnowledgeContent(e.target.value)}
                    placeholder="Paste product FAQs, positioning playbooks, pricing notes, or upload a file above..."
                    className="w-full rounded-lg border border-slate-200 p-3 text-xs font-mono text-slate-800 focus:border-[#008BF8] focus:outline-hidden resize-y"
                    required
                  />
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isUploadingKnowledge}
                  onClick={() => {
                    setSelectedBinaryFile(null);
                    setUploadModalOpen(false);
                  }}
                  className="h-9 px-4 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploadingKnowledge}
                  className="h-9 px-4 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {isUploadingKnowledge ? "Adding to Bot..." : "Add to Knowledge Base"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Knowledge Asset Slide-Over Drawer */}
      {inspectedDoc && (
        <div
          className="fixed inset-0 z-40 bg-[#0F1923]/30 backdrop-blur-[2px] flex justify-end"
          onClick={() => setInspectedDoc(null)}
        >
          <div
            className="w-full max-w-lg bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#008BF8]">
                  {inspectedDoc.meta.source === "website"
                    ? "Website Asset"
                    : "Uploaded Knowledge Doc"}
                </span>
                <h2 className="text-base font-bold text-[#0F1923] truncate mt-0.5">
                  {inspectedDoc.meta.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInspectedDoc(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F1923] hover:bg-[#F5F7FB] cursor-pointer shrink-0"
                aria-label="Close document"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              <div className="p-3.5 rounded-lg bg-[#F5F7FB] border border-slate-200/70 space-y-1">
                <p className="font-mono text-[11px] text-slate-600 break-all">
                  {inspectedDoc.meta.pageUrl || inspectedDoc.meta.s3Key}
                </p>
                <p className="text-[11px] text-slate-500">
                  {formatBytes(inspectedDoc.meta.byteSize)} · Updated{" "}
                  {formatReadableDate(inspectedDoc.meta.lastSyncedAt)}
                  {inspectedDoc.meta.uploadedBy
                    ? ` · By ${inspectedDoc.meta.uploadedBy}`
                    : ""}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="font-semibold text-slate-500 block">
                  Bot Knowledge Content
                </span>
                {inspectedDoc.loading ? (
                  <div className="py-10 text-center text-slate-400">
                    Loading document content...
                  </div>
                ) : (
                  <pre className="whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-slate-800 bg-slate-50 border border-slate-200/80 rounded-xl p-4 max-h-[55vh] overflow-y-auto">
                    {inspectedDoc.content}
                  </pre>
                )}
              </div>

              {onDeleteKnowledgeDoc && (
                <div className="pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = inspectedDoc.meta.id;
                      setInspectedDoc(null);
                      void onDeleteKnowledgeDoc(targetId);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove from Bot Knowledge</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
