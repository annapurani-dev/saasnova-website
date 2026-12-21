"use client";

import React, { useState } from "react";
import {
  Calendar,
  Check,
  Edit3,
  Eye,
  Image as ImageIcon,
  Newspaper,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import type {
  EventItem,
  NewsItem,
  ShowEpisode,
} from "@/components/resources/resourcesData";
import type { NewsArticle } from "@/components/resources/newsArticles";
import type { MediaAssetItem } from "@/types/admin";
import {
  EventDraftPreview,
  NewsDraftPreview,
  ResourceMediaPickerDrawer,
  ShowEpisodeDraftPreview,
} from "@/components/admin/AdminResourceDraftPreviews";

export type ResourceModalKind = "episode" | "webinar" | "event" | "news";

interface AdminShowEventNewsModalProps {
  kind: ResourceModalKind;
  initialEpisode?: ShowEpisode;
  initialEvent?: EventItem;
  initialNews?: NewsItem;
  mediaAssets?: MediaAssetItem[];
  onClose: () => void;
  onSaveEpisode: (item: ShowEpisode) => void;
  onSaveEvent: (item: EventItem) => void;
  onSaveNews: (item: NewsItem) => void;
}

export function extractYouTubeId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    if (trimmed.includes("youtube.com") || trimmed.includes("youtu.be")) {
      const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
      if (url.hostname.includes("youtu.be")) {
        return url.pathname.replace(/^\//, "").split("/")[0] || "";
      }
      const vParam = url.searchParams.get("v");
      if (vParam) return vParam;
      const match = url.pathname.match(/\/(?:embed|shorts|live)\/([^/?#]+)/);
      if (match?.[1]) return match[1];
    }
  } catch {
    // Fallback to raw trimmed value
  }
  return trimmed;
}

export default function AdminShowEventNewsModal({
  kind,
  initialEpisode,
  initialEvent,
  initialNews,
  mediaAssets = [],
  onClose,
  onSaveEpisode,
  onSaveEvent,
  onSaveNews,
}: AdminShowEventNewsModalProps) {
  const isShowKind = kind === "episode" || kind === "webinar";
  const isEditing = Boolean(initialEpisode || initialEvent || initialNews);

  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [showVaultPicker, setShowVaultPicker] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // ── 1. SHOW EPISODE / WEBINAR / SHORT STATE (Strictly empty on Add New) ──
  const [showForm, setShowForm] = useState(() => ({
    format: initialEpisode
      ? initialEpisode.isShort
        ? ("short" as const)
        : initialEpisode.isWebinar
        ? ("webinar" as const)
        : ("episode" as const)
      : kind === "webinar"
      ? ("webinar" as const)
      : ("episode" as const),
    episodeNumber: initialEpisode?.episodeNumber ?? "",
    title: initialEpisode?.title ?? "",
    duration: initialEpisode?.duration ?? "",
    tag: initialEpisode?.tag ?? "",
    youtubeInput: initialEpisode?.youtubeId ?? "",
    description: initialEpisode?.description ?? "",
  }));

  // ── 2. EVENT STATE (Strictly empty on Add New) ──
  const [eventForm, setEventForm] = useState({
    isUpcoming: initialEvent ? Boolean(initialEvent.isUpcoming) : true,
    title: initialEvent?.title ?? "",
    date: initialEvent?.date ?? "",
    location: initialEvent?.location ?? "",
    venue: initialEvent?.venue ?? "",
    tag: initialEvent?.tag ?? "",
    image: initialEvent?.image ?? "",
    rsvpUrl: initialEvent?.rsvpUrl ?? "",
    ctaText: initialEvent?.ctaText ?? "",
    externalLink: initialEvent?.externalLink ?? "",
    description: initialEvent?.description ?? "",
  });

  // ── 3. NEWS & PRESS STATE (Strictly empty on Add New) ──
  const [newsForm, setNewsForm] = useState({
    title: initialNews?.title ?? "",
    category: initialNews?.category ?? "",
    date: initialNews?.date ?? "",
    location: initialNews?.location ?? "",
    image: initialNews?.image ?? "",
    url: initialNews?.url ?? "",
    isExternal: initialNews?.isExternal ?? true,
    summary: initialNews?.summary ?? "",
  });

  const initialArticle = initialNews?.article;
  const [articleForm, setArticleForm] = useState({
    masthead: initialArticle?.masthead ?? "",
    cardMasthead: initialArticle?.cardMasthead ?? "",
    volume: initialArticle?.volume ?? "",
    issueDate: initialArticle?.issueDate ?? "",
    dateline: initialArticle?.dateline ?? "",
    deck: initialArticle?.deck ?? "",
    leadParagraph: initialArticle?.leadParagraph ?? "",
    paragraphs: initialArticle?.paragraphs?.join("\n\n") ?? "",
    quotes:
      initialArticle?.quotes?.map((q) => `${q.speaker} | ${q.role} | ${q.quote}`).join("\n") ?? "",
    deliverables:
      initialArticle?.deliverables?.map((d) => `${d.title} | ${d.description}`).join("\n") ?? "",
    briefQuote: initialArticle?.briefQuote ?? "",
    briefAttribution: initialArticle?.briefAttribution ?? "",
    wireSource: initialArticle?.wireMeta?.source ?? "",
    wireContact: initialArticle?.wireMeta?.contact ?? "",
    wireDistribution: initialArticle?.wireMeta?.distribution?.join(", ") ?? "",
    wireUrl: initialArticle?.wireMeta?.originalUrl ?? "",
  });

  const cleanYoutubeId = extractYouTubeId(showForm.youtubeInput);

  const draftEpisode: ShowEpisode = {
    id: initialEpisode?.id || `ep-${Date.now().toString().slice(-5)}`,
    episodeNumber: showForm.episodeNumber.trim(),
    title: showForm.title.trim(),
    duration: showForm.duration.trim(),
    youtubeId: cleanYoutubeId,
    embedUrl: cleanYoutubeId ? `https://www.youtube.com/embed/${cleanYoutubeId}` : "",
    description: showForm.description.trim(),
    tag: showForm.tag.trim(),
    isShort: showForm.format === "short",
    isWebinar: showForm.format === "webinar",
  };

  const draftEvent: EventItem = {
    id: initialEvent?.id || `event-${Date.now().toString().slice(-5)}`,
    title: eventForm.title.trim(),
    date: eventForm.date.trim(),
    location: eventForm.location.trim(),
    venue: eventForm.venue.trim(),
    tag: eventForm.tag.trim(),
    description: eventForm.description.trim(),
    isUpcoming: eventForm.isUpcoming,
    image: eventForm.image.trim() || undefined,
    rsvpUrl: eventForm.rsvpUrl.trim() || undefined,
    ctaText: eventForm.ctaText.trim() || undefined,
    externalLink: eventForm.externalLink.trim() || undefined,
  };

  const splitLines = (text: string) =>
    text.split("\n").map((l) => l.trim()).filter(Boolean);
  const articleHasContent = Object.values(articleForm).some((v) => v.trim());
  const draftArticle: NewsArticle | null = articleHasContent
    ? {
        masthead: articleForm.masthead.trim(),
        cardMasthead: articleForm.cardMasthead.trim() || undefined,
        volume: articleForm.volume.trim(),
        issueDate: articleForm.issueDate.trim(),
        dateline: articleForm.dateline.trim(),
        deck: articleForm.deck.trim(),
        leadParagraph: articleForm.leadParagraph.trim(),
        paragraphs: articleForm.paragraphs
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean),
        quotes: splitLines(articleForm.quotes).map((line) => {
          const [speaker = "", role = "", ...rest] = line.split("|").map((x) => x.trim());
          return { speaker, role, quote: rest.join(" | ") };
        }),
        deliverables: splitLines(articleForm.deliverables).map((line) => {
          const [title = "", ...rest] = line.split("|").map((x) => x.trim());
          return { title, description: rest.join(" | ") };
        }),
        briefQuote: articleForm.briefQuote.trim() || undefined,
        briefAttribution: articleForm.briefAttribution.trim() || undefined,
        wireMeta:
          articleForm.wireSource.trim() || articleForm.wireUrl.trim()
            ? {
                source: articleForm.wireSource.trim(),
                contact: articleForm.wireContact.trim(),
                distribution: articleForm.wireDistribution
                  .split(",")
                  .map((x) => x.trim())
                  .filter(Boolean),
                originalUrl: articleForm.wireUrl.trim() || newsForm.url.trim(),
              }
            : undefined,
      }
    : null;

  const draftNews: NewsItem = {
    id: initialNews?.id || `news-${Date.now().toString().slice(-5)}`,
    title: newsForm.title.trim(),
    category: newsForm.category.trim(),
    date: newsForm.date.trim(),
    location: newsForm.location.trim(),
    summary: newsForm.summary.trim(),
    image: newsForm.image.trim(),
    url: newsForm.url.trim(),
    isExternal: newsForm.isExternal,
    article: draftArticle,
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (isShowKind) {
      if (!draftEpisode.title) {
        setValidationError("Please enter a Title for this video.");
        return;
      }
      onSaveEpisode(draftEpisode);
      onClose();
      return;
    }

    if (kind === "event") {
      if (!draftEvent.title) {
        setValidationError("Please enter an Event Name.");
        return;
      }
      onSaveEvent(draftEvent);
      onClose();
      return;
    }

    if (!draftNews.title) {
      setValidationError("Please enter a Headline / Title.");
      return;
    }
    onSaveNews(draftNews);
    onClose();
  };

  const modalHeading = isShowKind
    ? isEditing
      ? `Edit ${showForm.format === "webinar" ? "Webinar" : showForm.format === "short" ? "YouTube Short" : "Show Episode"}`
      : showForm.format === "webinar"
      ? "Add New Webinar (The Jen GTM Show)"
      : "Add New Episode (The Jen GTM Show)"
    : kind === "event"
    ? isEditing
      ? "Edit Event / Summit"
      : "Add New Event / Summit"
    : isEditing
    ? "Edit Press Release / News"
    : "Publish New Press Release / News";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/55 backdrop-blur-xs animate-in fade-in duration-150">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#008BF8] flex items-center justify-center shrink-0">
              {kind === "webinar" ? (
                <Sparkles className="w-4 h-4" />
              ) : isShowKind ? (
                <Video className="w-4 h-4" />
              ) : kind === "event" ? (
                <Calendar className="w-4 h-4" />
              ) : (
                <Newspaper className="w-4 h-4" />
              )}
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
              {modalHeading}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setTab("edit")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  tab === "edit"
                    ? "bg-white text-[#008BF8] shadow-2xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Fields</span>
              </button>
              <button
                type="button"
                onClick={() => setTab("preview")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  tab === "preview"
                    ? "bg-white text-[#008BF8] shadow-2xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Draft</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 bg-white">
          {tab === "preview" ? (
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F5F7FB] border border-slate-200/80">
              {isShowKind && <ShowEpisodeDraftPreview episode={draftEpisode} />}
              {kind === "event" && <EventDraftPreview event={draftEvent} />}
              {kind === "news" && <NewsDraftPreview item={draftNews} />}
            </div>
          ) : (
            <div className="space-y-4">
              {validationError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {validationError}
                </div>
              )}

              {/* ── A. THE JEN GTM SHOW (EPISODE / WEBINAR / SHORT) ── */}
              {isShowKind && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Show Channel Format (Controls /resources?view=show filters &amp; shelf)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "episode", label: "Show Episode" },
                          { id: "webinar", label: "Partner Webinar" },
                          { id: "short", label: "YouTube Short" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setShowForm({ ...showForm, format: opt.id })}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                            showForm.format === opt.id
                              ? "border-[#008BF8] bg-[#008BF8]/8 text-[#008BF8]"
                              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {showForm.format === "short"
                          ? "Short Label"
                          : showForm.format === "webinar"
                          ? "Session Label"
                          : "Episode #"}
                      </label>
                      <input
                        type="text"
                        value={showForm.episodeNumber}
                        onChange={(e) =>
                          setShowForm({ ...showForm, episodeNumber: e.target.value })
                        }
                        placeholder={
                          showForm.format === "short"
                            ? "e.g. S5"
                            : showForm.format === "webinar"
                            ? "e.g. Webinar 06"
                            : "e.g. 09"
                        }
                        className="w-full px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-900 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Duration
                      </label>
                      <input
                        type="text"
                        value={showForm.duration}
                        onChange={(e) =>
                          setShowForm({ ...showForm, duration: e.target.value })
                        }
                        placeholder={showForm.format === "short" ? "e.g. 55 sec" : "e.g. 24 min"}
                        className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tag Badge
                      </label>
                      <input
                        type="text"
                        value={showForm.tag}
                        onChange={(e) => setShowForm({ ...showForm, tag: e.target.value })}
                        placeholder={
                          showForm.format === "webinar"
                            ? "e.g. AWS Co-Sell"
                            : "e.g. Episode 8"
                        }
                        className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Video Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={showForm.title}
                      onChange={(e) => setShowForm({ ...showForm, title: e.target.value })}
                      placeholder="e.g. Why Most Cloud Marketplace Listings Never Drive Pipeline"
                      className="w-full px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-900 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      YouTube Video URL or ID
                    </label>
                    <input
                      type="text"
                      value={showForm.youtubeInput}
                      onChange={(e) =>
                        setShowForm({ ...showForm, youtubeInput: e.target.value })
                      }
                      placeholder="Paste https://youtube.com/watch?v=... or raw video ID"
                      className="w-full px-3.5 py-2 text-xs sm:text-sm font-mono text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                    />
                    {cleanYoutubeId && (
                      <p className="text-[11px] font-mono text-emerald-700 mt-1">
                        ✓ Extracted YouTube ID: {cleanYoutubeId}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Show Notes / Description
                    </label>
                    <textarea
                      rows={3}
                      value={showForm.description}
                      onChange={(e) =>
                        setShowForm({ ...showForm, description: e.target.value })
                      }
                      placeholder="Summary displayed below the broadcast player..."
                      className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* ── B. EVENT / SUMMIT FIELDS ── */}
              {kind === "event" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/70 border border-slate-200/80">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">
                        Event Section Placement
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Upcoming renders the large VIP Boarding Pass; Recent renders the Field Badge card.
                      </span>
                    </div>
                    <div className="inline-flex p-0.5 rounded-lg bg-slate-200/70 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setEventForm({ ...eventForm, isUpcoming: true })}
                        className={`px-3 py-1 rounded-md transition cursor-pointer ${
                          eventForm.isUpcoming
                            ? "bg-white text-[#008BF8] shadow-2xs"
                            : "text-slate-600"
                        }`}
                      >
                        Upcoming
                      </button>
                      <button
                        type="button"
                        onClick={() => setEventForm({ ...eventForm, isUpcoming: false })}
                        className={`px-3 py-1 rounded-md transition cursor-pointer ${
                          !eventForm.isUpcoming
                            ? "bg-white text-[#008BF8] shadow-2xs"
                            : "text-slate-600"
                        }`}
                      >
                        Recent
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Event / Summit Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                      placeholder="e.g. SaaSNova Executive Networking Dinner"
                      className="w-full px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-900 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Date / Time
                      </label>
                      <input
                        type="text"
                        value={eventForm.date}
                        onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                        placeholder="e.g. Tuesday, December 1 | 7–9 PM"
                        className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        City / Location Pill
                      </label>
                      <input
                        type="text"
                        value={eventForm.location}
                        onChange={(e) =>
                          setEventForm({ ...eventForm, location: e.target.value })
                        }
                        placeholder="e.g. Las Vegas, NV"
                        className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Venue Details
                      </label>
                      <input
                        type="text"
                        value={eventForm.venue}
                        onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                        placeholder="e.g. RPM Italian · Caesars Palace"
                        className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tag Pill (Shown on Recent Badge Card)
                      </label>
                      <input
                        type="text"
                        value={eventForm.tag}
                        onChange={(e) => setEventForm({ ...eventForm, tag: e.target.value })}
                        placeholder="e.g. March 2026 or Keynote"
                        className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {/* Venue Photo Media Vault Picker */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-700">
                        Venue / Stage Photo (Displayed on Upcoming VIP Pass)
                      </label>
                      {eventForm.image && (
                        <button
                          type="button"
                          onClick={() => setEventForm({ ...eventForm, image: "" })}
                          className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                        >
                          Clear photo
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowVaultPicker((prev) => !prev)}
                      className="w-full p-2.5 rounded-xl border-2 border-dashed border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] flex items-center gap-3 transition cursor-pointer text-left"
                    >
                      <div className="w-16 h-10 rounded-lg border border-slate-200 bg-slate-900 flex items-center justify-center overflow-hidden shrink-0">
                        {eventForm.image ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={eventForm.image}
                            alt="Event venue"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-slate-800 block truncate">
                          {eventForm.image || "No event photo selected"}
                        </span>
                        <span className="text-[11px] font-semibold text-[#008BF8]">
                          Click to choose from Media Vault
                        </span>
                      </div>
                    </button>

                    {showVaultPicker && (
                      <ResourceMediaPickerDrawer
                        title="Select Event Venue Photo"
                        assets={mediaAssets}
                        selectedSrc={eventForm.image}
                        onSelect={(src) => {
                          setEventForm({ ...eventForm, image: src });
                          setShowVaultPicker(false);
                        }}
                        onClose={() => setShowVaultPicker(false)}
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Action Button / Link Label
                      </label>
                      <input
                        type="text"
                        value={eventForm.ctaText}
                        onChange={(e) =>
                          setEventForm({ ...eventForm, ctaText: e.target.value })
                        }
                        placeholder="e.g. Request Your Spot"
                        className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {eventForm.isUpcoming
                          ? "RSVP / Calendly URL"
                          : "External Recap / Story URL"}
                      </label>
                      <input
                        type="text"
                        value={eventForm.isUpcoming ? eventForm.rsvpUrl : eventForm.externalLink}
                        onChange={(e) =>
                          eventForm.isUpcoming
                            ? setEventForm({ ...eventForm, rsvpUrl: e.target.value })
                            : setEventForm({ ...eventForm, externalLink: e.target.value })
                        }
                        placeholder="https://..."
                        className="w-full px-3.5 py-2 text-xs sm:text-sm font-mono text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Event Description
                    </label>
                    <textarea
                      rows={3}
                      value={eventForm.description}
                      onChange={(e) =>
                        setEventForm({ ...eventForm, description: e.target.value })
                      }
                      placeholder="Short overview shown on the VIP Ticket or Badge card..."
                      className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* ── C. NEWS & PRESS RELEASE FIELDS ── */}
              {kind === "news" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Headline / Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newsForm.title}
                      onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                      placeholder="e.g. SaaSNova Selected as Launch Partner for AWS Marketplace Storefront"
                      className="w-full px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-900 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Category / Filter Group
                      </label>
                      <input
                        type="text"
                        value={newsForm.category}
                        onChange={(e) =>
                          setNewsForm({ ...newsForm, category: e.target.value })
                        }
                        placeholder="e.g. Press Release or Partnership"
                        className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Dateline / City
                      </label>
                      <input
                        type="text"
                        value={newsForm.location}
                        onChange={(e) =>
                          setNewsForm({ ...newsForm, location: e.target.value })
                        }
                        placeholder="e.g. New York, NY"
                        className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Release Date
                      </label>
                      <input
                        type="text"
                        value={newsForm.date}
                        onChange={(e) => setNewsForm({ ...newsForm, date: e.target.value })}
                        placeholder="e.g. June 16, 2026"
                        className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {/* Press Graphic Media Vault Picker */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-700">
                        Press / Partner Graphic (Broadsheet Reader Frame)
                      </label>
                      {newsForm.image && (
                        <button
                          type="button"
                          onClick={() => setNewsForm({ ...newsForm, image: "" })}
                          className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                        >
                          Clear image
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowVaultPicker((prev) => !prev)}
                      className="w-full p-2.5 rounded-xl border-2 border-dashed border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] flex items-center gap-3 transition cursor-pointer text-left"
                    >
                      <div className="w-16 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center p-1 overflow-hidden shrink-0">
                        {newsForm.image ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={newsForm.image}
                            alt="Press graphic"
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-slate-800 block truncate">
                          {newsForm.image || "No press graphic selected"}
                        </span>
                        <span className="text-[11px] font-semibold text-[#008BF8]">
                          Click to choose from Media Vault
                        </span>
                      </div>
                    </button>

                    {showVaultPicker && (
                      <ResourceMediaPickerDrawer
                        title="Select Press Release Graphic"
                        assets={mediaAssets}
                        selectedSrc={newsForm.image}
                        onSelect={(src) => {
                          setNewsForm({ ...newsForm, image: src });
                          setShowVaultPicker(false);
                        }}
                        onClose={() => setShowVaultPicker(false)}
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Source / Wire URL
                    </label>
                    <input
                      type="text"
                      value={newsForm.url}
                      onChange={(e) => setNewsForm({ ...newsForm, url: e.target.value })}
                      placeholder="https://einpresswire.com/... or /solutions/storefront"
                      className="w-full px-3.5 py-2 text-xs sm:text-sm font-mono text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Lead Story / Executive Summary
                    </label>
                    <textarea
                      rows={4}
                      value={newsForm.summary}
                      onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
                      placeholder="Opening story lead shown in the newspaper broadsheet column..."
                      className="w-full px-3.5 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                    />
                  </div>

                  <details className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5" open={Boolean(initialArticle)}>
                    <summary className="cursor-pointer text-xs font-bold text-slate-800">
                      Full Article (broadsheet reader &amp; card brief)
                    </summary>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Leave blank to show the headline and summary only.
                    </p>
                    <div className="mt-3 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Masthead</label>
                        <input type="text"
                          value={articleForm.masthead}
                          onChange={(e) => setArticleForm({ ...articleForm, masthead: e.target.value })}
                          placeholder="THE SAASNOVA CHRONICLE"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Card Masthead</label>
                        <input type="text"
                          value={articleForm.cardMasthead}
                          onChange={(e) => setArticleForm({ ...articleForm, cardMasthead: e.target.value })}
                          placeholder="SAASNOVA CHRONICLE"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Volume / Issue</label>
                        <input type="text"
                          value={articleForm.volume}
                          onChange={(e) => setArticleForm({ ...articleForm, volume: e.target.value })}
                          placeholder="VOL. 26 · NO. 6"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Issue Date</label>
                        <input type="text"
                          value={articleForm.issueDate}
                          onChange={(e) => setArticleForm({ ...articleForm, issueDate: e.target.value })}
                          placeholder="Tuesday, June 16, 2026"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Dateline</label>
                        <input type="text"
                          value={articleForm.dateline}
                          onChange={(e) => setArticleForm({ ...articleForm, dateline: e.target.value })}
                          placeholder="NEW YORK, NY &amp; SEATTLE, WA"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Deck (sub-headline)</label>
                        <textarea rows={2}
                          value={articleForm.deck}
                          onChange={(e) => setArticleForm({ ...articleForm, deck: e.target.value })}
                          placeholder="One-sentence standfirst under the headline"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Lead Paragraph</label>
                        <textarea rows={3}
                          value={articleForm.leadParagraph}
                          onChange={(e) => setArticleForm({ ...articleForm, leadParagraph: e.target.value })}
                          placeholder="Opening paragraph of the article"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Body Paragraphs (blank line between paragraphs)</label>
                        <textarea rows={6}
                          value={articleForm.paragraphs}
                          onChange={(e) => setArticleForm({ ...articleForm, paragraphs: e.target.value })}
                          placeholder="Paragraph one..."
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Quotes (one per line: Speaker | Role | Quote)</label>
                        <textarea rows={4}
                          value={articleForm.quotes}
                          onChange={(e) => setArticleForm({ ...articleForm, quotes: e.target.value })}
                          placeholder="Jen Dawson | Founder &amp; CEO, SaaSNova | Quote text"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Deliverables (one per line: Title | Description)</label>
                        <textarea rows={4}
                          value={articleForm.deliverables}
                          onChange={(e) => setArticleForm({ ...articleForm, deliverables: e.target.value })}
                          placeholder="Branded Seller Architecture | Custom brand hub layout..."
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Card Brief Quote</label>
                        <input type="text"
                          value={articleForm.briefQuote}
                          onChange={(e) => setArticleForm({ ...articleForm, briefQuote: e.target.value })}
                          placeholder="Short quote shown on the news card"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Card Brief Attribution</label>
                        <input type="text"
                          value={articleForm.briefAttribution}
                          onChange={(e) => setArticleForm({ ...articleForm, briefAttribution: e.target.value })}
                          placeholder="Hussein Khazaal, AWS"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Wire Source</label>
                        <input type="text"
                          value={articleForm.wireSource}
                          onChange={(e) => setArticleForm({ ...articleForm, wireSource: e.target.value })}
                          placeholder="SaaSNova Global Communications Desk"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Wire Media Contact</label>
                        <input type="text"
                          value={articleForm.wireContact}
                          onChange={(e) => setArticleForm({ ...articleForm, wireContact: e.target.value })}
                          placeholder="press@saasnova.ai"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Wire Channels (comma separated)</label>
                        <input type="text"
                          value={articleForm.wireDistribution}
                          onChange={(e) => setArticleForm({ ...articleForm, wireDistribution: e.target.value })}
                          placeholder="Enterprise SaaS, Cloud Marketplaces"
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Original Release URL</label>
                        <input type="text"
                          value={articleForm.wireUrl}
                          onChange={(e) => setArticleForm({ ...articleForm, wireUrl: e.target.value })}
                          placeholder="Defaults to the Source / Wire URL"
                          className="w-full px-3 py-2 text-xs font-mono text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                      </div>
                    </div>
                  </details>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-end gap-2.5 bg-slate-50/60 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs sm:text-sm font-bold shadow-[0_2px_8px_rgba(0,139,248,0.25)] transition cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>
              {isEditing
                ? "Save Changes"
                : isShowKind
                ? showForm.format === "webinar"
                  ? "Publish Webinar"
                  : "Publish Episode"
                : kind === "event"
                ? "Publish Event"
                : "Publish Press Release"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
