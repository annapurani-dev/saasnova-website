"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Video,
  Award,
  Calendar,
  Newspaper,
  BookOpen,
  ExternalLink,
  Save,
  Plus,
  Trash2,
  Edit3,
} from "lucide-react";
import AdminRichContentEditorModal from "@/components/admin/AdminRichContentEditorModal";
import AdminShowEventNewsModal, {
  type ResourceModalKind,
} from "@/components/admin/AdminShowEventNewsModal";
import type { MediaAssetItem } from "@/types/admin";
import type {
  BlogItem,
  ShowEpisode,
  CaseStudyItem,
  WebinarItem,
  EventItem,
  NewsItem,
} from "@/components/resources/resourcesData";

interface AdminResourcesChannelManagerViewProps {
  blogs: BlogItem[];
  onAddBlog: (item?: BlogItem) => void;
  onDeleteBlog: (id: string) => void;
  onUpdateBlog: (id: string, field: keyof BlogItem, value: unknown) => void;
  episodes: ShowEpisode[];
  onAddEpisode: (item?: ShowEpisode) => void;
  onDeleteEpisode: (id: string) => void;
  onUpdateEpisode: (id: string, field: keyof ShowEpisode, value: unknown) => void;
  caseStudies: CaseStudyItem[];
  onAddCaseStudy: (item?: CaseStudyItem) => void;
  onDeleteCaseStudy: (id: string) => void;
  onUpdateCaseStudy: (id: string, field: keyof CaseStudyItem, value: unknown) => void;
  webinars?: WebinarItem[];
  onAddWebinar?: (item?: WebinarItem) => void;
  onDeleteWebinar?: (id: string) => void;
  onUpdateWebinar?: (id: string, field: keyof WebinarItem, value: unknown) => void;
  events: EventItem[];
  onAddEvent: (item?: EventItem) => void;
  onDeleteEvent: (id: string) => void;
  onUpdateEvent: (id: string, field: keyof EventItem, value: unknown) => void;
  news: NewsItem[];
  onAddNews: (item?: NewsItem) => void;
  onDeleteNews: (id: string) => void;
  onUpdateNews: (id: string, field: keyof NewsItem, value: unknown) => void;
  mediaAssets?: MediaAssetItem[];
  onSave: () => void;
}

export default function AdminResourcesChannelManagerView({
  blogs,
  onAddBlog,
  onDeleteBlog,
  onUpdateBlog,
  episodes,
  onAddEpisode,
  onDeleteEpisode,
  onUpdateEpisode,
  caseStudies,
  onAddCaseStudy,
  onDeleteCaseStudy,
  onUpdateCaseStudy,
  events,
  onAddEvent,
  onDeleteEvent,
  onUpdateEvent,
  news,
  onAddNews,
  onDeleteNews,
  onUpdateNews,
  mediaAssets = [],
  onSave,
}: AdminResourcesChannelManagerViewProps) {
  const [activeChannel, setActiveChannel] = useState<
    "blog" | "show" | "case-studies" | "events" | "news"
  >("blog");

  // Full Rich Modal State (Blogs & Case Studies — Add empty OR Edit populated)
  const [richEditorConfig, setRichEditorConfig] = useState<{
    type: "blog" | "case-study";
    initialData?: BlogItem | CaseStudyItem;
  } | null>(null);

  // Full Modal State (The Show Episode/Webinar/Short, Events, News — Add empty OR Edit populated)
  const [itemModalConfig, setItemModalConfig] = useState<{
    kind: ResourceModalKind;
    initialEpisode?: ShowEpisode;
    initialEvent?: EventItem;
    initialNews?: NewsItem;
  } | null>(null);

  const handleSaveBlogFromModal = (savedBlog: BlogItem) => {
    const exists = blogs.some((b) => b.id === savedBlog.id);
    if (exists) {
      (Object.keys(savedBlog) as (keyof BlogItem)[]).forEach((key) => {
        onUpdateBlog(savedBlog.id, key, savedBlog[key]);
      });
    } else {
      onAddBlog(savedBlog);
    }
    setRichEditorConfig(null);
  };

  const handleSaveCaseStudyFromModal = (savedCase: CaseStudyItem) => {
    const exists = caseStudies.some((c) => c.id === savedCase.id);
    if (exists) {
      (Object.keys(savedCase) as (keyof CaseStudyItem)[]).forEach((key) => {
        onUpdateCaseStudy(savedCase.id, key, savedCase[key]);
      });
    } else {
      onAddCaseStudy(savedCase);
    }
    setRichEditorConfig(null);
  };

  const handleSaveEpisodeFromModal = (savedEp: ShowEpisode) => {
    const exists = episodes.some((ep) => ep.id === savedEp.id);
    if (exists) {
      (Object.keys(savedEp) as (keyof ShowEpisode)[]).forEach((key) => {
        onUpdateEpisode(savedEp.id, key, savedEp[key]);
      });
    } else {
      onAddEpisode(savedEp);
    }
    setItemModalConfig(null);
  };

  const handleSaveEventFromModal = (savedEv: EventItem) => {
    const exists = events.some((ev) => ev.id === savedEv.id);
    if (exists) {
      (Object.keys(savedEv) as (keyof EventItem)[]).forEach((key) => {
        onUpdateEvent(savedEv.id, key, savedEv[key]);
      });
    } else {
      onAddEvent(savedEv);
    }
    setItemModalConfig(null);
  };

  const handleSaveNewsFromModal = (savedNews: NewsItem) => {
    const exists = news.some((n) => n.id === savedNews.id);
    if (exists) {
      (Object.keys(savedNews) as (keyof NewsItem)[]).forEach((key) => {
        onUpdateNews(savedNews.id, key, savedNews[key]);
      });
    } else {
      onAddNews(savedNews);
    }
    setItemModalConfig(null);
  };

  const totalItemsCount =
    blogs.length + episodes.length + caseStudies.length + events.length + news.length;

  return (
    <div className="space-y-5">
      {/* ── TOP ACTION BAR ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl bg-white border border-slate-200/85">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#008BF8]/10 text-[#008BF8] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F1923] tracking-tight">
              Resources &amp; Channel Manager
            </h2>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#008BF8]/10 text-[#008BF8]">
              {totalItemsCount} Items
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Add new content with empty templates, edit existing items in full studio modals, and preview live /resources output before publishing.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <Link
            href="/resources"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#008BF8] hover:border-[#008BF8] hover:bg-[#F5F7FB] transition whitespace-nowrap shrink-0"
            title="View /resources live on the website"
          >
            <span>Preview Live</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </Link>

          <button
            type="button"
            onClick={onSave}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5 shrink-0" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* ── CHANNEL TABS NAVIGATION ── */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 overflow-x-auto pb-1">
        {(
          [
            { id: "blog", label: "Blog & Guides", icon: FileText, count: blogs.length },
            { id: "show", label: "The Show & Webinars", icon: Video, count: episodes.length },
            { id: "case-studies", label: "Case Studies", icon: Award, count: caseStudies.length },
            { id: "events", label: "Events & Summits", icon: Calendar, count: events.length },
            { id: "news", label: "News & Press", icon: Newspaper, count: news.length },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeChannel === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveChannel(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-t-xl transition whitespace-nowrap cursor-pointer border-b-2 -mb-px ${
                isActive
                  ? "text-[#008BF8] border-[#008BF8] bg-white font-bold"
                  : "text-slate-500 border-transparent hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── CONTENT AREA BY CHANNEL ── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {activeChannel === "blog" && "Blog Articles & Execution Guides"}
              {activeChannel === "show" && "The Jen GTM Show (Episodes, Webinars & Shorts)"}
              {activeChannel === "case-studies" && "Customer Success Case Studies"}
              {activeChannel === "events" && "Events & Executive Summits"}
              {activeChannel === "news" && "Press Releases & Ecosystem News"}
            </h3>
            <p className="text-xs text-slate-500">
              Click &ldquo;Add&rdquo; for a blank draft modal, or click &ldquo;Edit&rdquo; on any item to open its full studio modal &amp; live preview.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            {activeChannel === "blog" && (
              <button
                type="button"
                onClick={() => setRichEditorConfig({ type: "blog" })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold shadow-2xs transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Article</span>
              </button>
            )}

            {activeChannel === "show" && (
              <button
                type="button"
                onClick={() => setItemModalConfig({ kind: "episode" })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold shadow-2xs transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Episode / Webinar / Short</span>
              </button>
            )}

            {activeChannel === "case-studies" && (
              <button
                type="button"
                onClick={() => setRichEditorConfig({ type: "case-study" })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold shadow-2xs transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Case Study</span>
              </button>
            )}

            {activeChannel === "events" && (
              <button
                type="button"
                onClick={() => setItemModalConfig({ kind: "event" })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold shadow-2xs transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Event</span>
              </button>
            )}

            {activeChannel === "news" && (
              <button
                type="button"
                onClick={() => setItemModalConfig({ kind: "news" })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold shadow-2xs transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Press Release</span>
              </button>
            )}
          </div>
        </div>

        {/* ── CHANNEL 1: BLOG ARTICLES ── */}
        {activeChannel === "blog" && (
          <div className="space-y-3">
            {blogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-xl">
                No blog articles added yet. Click &ldquo;Add New Article&rdquo; above.
              </div>
            ) : (
              blogs.map((b) => (
                <div
                  key={b.id}
                  onClick={() => setRichEditorConfig({ type: "blog", initialData: b })}
                  className="p-3.5 border border-slate-200 rounded-xl bg-white hover:border-[#008BF8]/60 hover:bg-slate-50/50 transition flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {b.image && (
                      <div className="w-12 h-8 rounded-md bg-[#0A1628] border border-slate-200 overflow-hidden shrink-0 hidden sm:flex items-center justify-center p-0.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={b.image}
                          alt={b.title}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {b.title}
                        </p>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-[#008BF8] border border-sky-100 shrink-0">
                          {b.category}
                        </span>
                        {b.featured && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-pink-50 text-[#FA0F9C] border border-pink-200 shrink-0">
                            Featured
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">
                        {b.date} · {b.readTime} · {b.author}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRichEditorConfig({ type: "blog", initialData: b });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#008BF8] text-xs font-semibold text-slate-700 hover:text-[#008BF8] transition cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteBlog(b.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                      title="Delete article"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── CHANNEL 2: THE SHOW & WEBINARS (UNIFIED YOUTUBE CHANNEL) ── */}
        {activeChannel === "show" && (
          <div className="space-y-3">
            {episodes.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-xl">
                No videos in The Jen GTM Show yet. Click &ldquo;Add Episode / Webinar / Short&rdquo; above.
              </div>
            ) : (
              episodes.map((ep) => (
                <div
                  key={ep.id}
                  onClick={() =>
                    setItemModalConfig({
                      kind: ep.isWebinar ? "webinar" : "episode",
                      initialEpisode: ep,
                    })
                  }
                  className="p-3.5 border border-slate-200 rounded-xl bg-white hover:border-[#008BF8]/60 hover:bg-slate-50/50 transition flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                          ep.isShort
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : ep.isWebinar
                            ? "bg-pink-50 text-[#FA0F9C] border-pink-200"
                            : "bg-sky-50 text-[#008BF8] border-sky-200"
                        }`}
                      >
                        {ep.isShort ? "SHORT" : ep.isWebinar ? "WEBINAR" : "EPISODE"}
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {ep.episodeNumber ? `${ep.episodeNumber}: ` : ""}
                        {ep.title}
                      </p>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {ep.tag} · Duration: {ep.duration} · YouTube ID: {ep.youtubeId || "—"}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setItemModalConfig({
                          kind: ep.isWebinar ? "webinar" : "episode",
                          initialEpisode: ep,
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#008BF8] text-xs font-semibold text-slate-700 hover:text-[#008BF8] transition cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteEpisode(ep.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                      title="Delete video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── CHANNEL 3: CASE STUDIES ── */}
        {activeChannel === "case-studies" && (
          <div className="space-y-3">
            {caseStudies.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-xl">
                No case studies added yet. Click &ldquo;Add Case Study&rdquo; above.
              </div>
            ) : (
              caseStudies.map((cs) => (
                <div
                  key={cs.id}
                  onClick={() =>
                    setRichEditorConfig({ type: "case-study", initialData: cs })
                  }
                  className="p-3.5 border border-slate-200 rounded-xl bg-white hover:border-[#008BF8]/60 hover:bg-slate-50/50 transition flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {cs.logo && (
                      <div className="w-10 h-10 rounded-lg bg-[#F5F7FB] border border-slate-200 flex items-center justify-center p-1 shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cs.logo}
                          alt={cs.client}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {cs.client}
                        </p>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          {cs.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">{cs.title}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRichEditorConfig({ type: "case-study", initialData: cs });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#008BF8] text-xs font-semibold text-slate-700 hover:text-[#008BF8] transition cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCaseStudy(cs.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                      title="Delete case study"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── CHANNEL 4: EVENTS ── */}
        {activeChannel === "events" && (
          <div className="space-y-3">
            {events.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-xl">
                No events added yet. Click &ldquo;Add Event&rdquo; above.
              </div>
            ) : (
              events.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => setItemModalConfig({ kind: "event", initialEvent: ev })}
                  className="p-3.5 border border-slate-200 rounded-xl bg-white hover:border-[#008BF8]/60 hover:bg-slate-50/50 transition flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                          ev.isUpcoming
                            ? "bg-pink-50 text-[#FA0F9C] border-pink-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {ev.isUpcoming ? "UPCOMING" : "RECENT"}
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {ev.title}
                      </p>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-[#008BF8] border border-sky-100 shrink-0">
                        {ev.date}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {ev.location}
                      {ev.venue ? ` · ${ev.venue}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setItemModalConfig({ kind: "event", initialEvent: ev });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#008BF8] text-xs font-semibold text-slate-700 hover:text-[#008BF8] transition cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteEvent(ev.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                      title="Delete event"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── CHANNEL 5: NEWS & PRESS ── */}
        {activeChannel === "news" && (
          <div className="space-y-3">
            {news.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-xl">
                No press releases added yet. Click &ldquo;Add Press Release&rdquo; above.
              </div>
            ) : (
              news.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setItemModalConfig({ kind: "news", initialNews: item })}
                  className="p-3.5 border border-slate-200 rounded-xl bg-white hover:border-[#008BF8]/60 hover:bg-slate-50/50 transition flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {item.category} · {item.location} · {item.date}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setItemModalConfig({ kind: "news", initialNews: item });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#008BF8] text-xs font-semibold text-slate-700 hover:text-[#008BF8] transition cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNews(item.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                      title="Delete press release"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* ── Full Studio Modal: Blogs & Case Studies ── */}
      {richEditorConfig && (
        <AdminRichContentEditorModal
          type={richEditorConfig.type}
          initialData={richEditorConfig.initialData}
          mediaAssets={mediaAssets}
          onClose={() => setRichEditorConfig(null)}
          onSaveBlog={handleSaveBlogFromModal}
          onSaveCaseStudy={handleSaveCaseStudyFromModal}
        />
      )}

      {/* ── Full Studio Modal: The Show (Episodes/Webinars/Shorts), Events, News ── */}
      {itemModalConfig && (
        <AdminShowEventNewsModal
          kind={itemModalConfig.kind}
          initialEpisode={itemModalConfig.initialEpisode}
          initialEvent={itemModalConfig.initialEvent}
          initialNews={itemModalConfig.initialNews}
          mediaAssets={mediaAssets}
          onClose={() => setItemModalConfig(null)}
          onSaveEpisode={handleSaveEpisodeFromModal}
          onSaveEvent={handleSaveEventFromModal}
          onSaveNews={handleSaveNewsFromModal}
        />
      )}
    </div>
  );
}
