"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Building,
  Check,
  Clock,
  ExternalLink,
  Handshake,
  Image as ImageIcon,
  Lightbulb,
  MapPin,
  Newspaper,
  Target,
  TrendingUp,
  X,
} from "lucide-react";
import type { MediaAssetItem } from "@/types/admin";
import type {
  CaseStudyItem,
  EventItem,
  NewsItem,
  ShowEpisode,
} from "@/components/resources/resourcesData";
import { renderMarkdownBlocks } from "@/components/resources/markdownRenderer";

// ── 1. LIVE BLOG CARD + DOSSIER PREVIEW ──
interface BlogDraftPreviewProps {
  title: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  coverImage: string;
  summary: string;
  takeaways: string[];
  bodyContent: string;
  featured: boolean;
}

export function BlogDraftPreview({
  title,
  category,
  author,
  date,
  readTime,
  coverImage,
  summary,
  takeaways,
  bodyContent,
  featured,
}: BlogDraftPreviewProps) {
  const [mode, setMode] = useState<"card" | "dossier">("dossier");
  const isPink = category.toLowerCase().includes("isv");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
          Live /resources Blog Output
        </span>
        <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200/80 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setMode("card")}
            className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
              mode === "card"
                ? "bg-white text-[#008BF8] shadow-2xs font-bold"
                : "text-slate-600"
            }`}
          >
            {featured ? "Featured Card" : "Grid Card"}
          </button>
          <button
            type="button"
            onClick={() => setMode("dossier")}
            className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
              mode === "dossier"
                ? "bg-white text-[#008BF8] shadow-2xs font-bold"
                : "text-slate-600"
            }`}
          >
            Full Article Dossier
          </button>
        </div>
      </div>

      {mode === "card" ? (
        <div className="max-w-sm mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-md overflow-hidden flex flex-col">
          <div className="w-full aspect-[1671/940] bg-[#0A1628] overflow-hidden flex items-center justify-center p-3">
            {coverImage ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={coverImage}
                alt={title || "Cover"}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <span className="text-[11px] font-mono text-slate-400">
                Cover image placeholder
              </span>
            )}
          </div>
          <div className="p-5 space-y-3">
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold uppercase tracking-wider ${
                isPink
                  ? "bg-pink-50 text-[#FA0F9C] border border-pink-200/80"
                  : "bg-sky-50 text-[#008BF8] border border-sky-200/80"
              }`}
            >
              {category || "Category Pill"}
            </span>
            <h4 className="text-base font-bold text-slate-900 leading-snug line-clamp-2">
              {title || "Article Headline"}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
              {summary || "Article abstract / summary appears here on the live blog grid."}
            </p>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="font-mono text-slate-400 text-[11px]">
                {date || "Date"} · {readTime}
              </span>
              <span className="rounded-full px-3.5 py-1 text-[11px] font-bold text-white bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] inline-flex items-center gap-1">
                <span>Read</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-lg overflow-hidden text-slate-900">
          <div className="px-5 py-3 border-b border-slate-200/80 flex items-center gap-2.5 bg-white">
            <div className="w-7 h-7 rounded-full bg-sky-50 text-[#008BF8] border border-sky-100 flex items-center justify-center">
              <BookOpen className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="font-extrabold text-slate-900 text-xs">Blog</div>
              <div className="text-[10px] text-slate-500">Insights &amp; Ideas</div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="space-y-2.5 border-b border-slate-100 pb-4">
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                  isPink
                    ? "bg-pink-50 text-[#FA0F9C] border border-pink-200"
                    : "bg-sky-50 text-[#008BF8] border border-sky-200"
                }`}
              >
                {category || "Category"}
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                {title || "Article Headline"}
              </h1>
              {summary && (
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {summary}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 pt-1">
                <span className="font-semibold text-slate-800">
                  {author || "Author Name"}
                </span>
                <span>·</span>
                <span>{date || "Publication Date"}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{readTime}</span>
                </span>
              </div>
            </div>

            {coverImage && (
              <div className="rounded-2xl overflow-hidden bg-[#0A1628] border border-slate-200 p-2 flex items-center justify-center max-h-56">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverImage}
                  alt={title || "Cover"}
                  className="max-h-52 w-auto object-contain"
                />
              </div>
            )}

            {takeaways.length > 0 && (
              <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-100 space-y-2">
                <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#008BF8]">
                  Key Takeaways
                </span>
                <ul className="space-y-1.5">
                  {takeaways.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-slate-700"
                    >
                      <Check className="w-3.5 h-3.5 text-[#008BF8] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              {renderMarkdownBlocks(
                bodyContent,
                "Write body copy to preview headings, quotes, bullet lists, and inline media here."
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── 2. LIVE THE JEN GTM SHOW TV MONITOR PREVIEW ──
export function ShowEpisodeDraftPreview({ episode }: { episode: ShowEpisode }) {
  const queueLabel = episode.isShort
    ? "⚡ SHORT"
    : episode.isWebinar
    ? "WEBINAR"
    : `EP ${episode.episodeNumber || "—"}`;

  return (
    <div className="space-y-4">
      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
        Live /resources TV Broadcast Monitor Preview
      </div>

      <div className="relative bg-slate-950 rounded-2xl p-3.5 sm:p-4 border-2 border-slate-800 shadow-xl">
        {/* TV Top Bezel */}
        <div className="flex items-center justify-between px-2 pb-2.5 mb-2.5 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-500/40 text-[#FA0F9C] text-[10px] font-mono font-black tracking-wider uppercase shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FA0F9C]" />
              <span>ON AIR</span>
            </div>
            <span className="text-slate-600 font-mono text-xs">|</span>
            <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-slate-300 truncate">
              <span className={episode.isShort ? "text-[#FA0F9C]" : "text-[#008BF8]"}>
                {queueLabel}
              </span>
              <span className="text-slate-500">·</span>
              <span className="truncate text-slate-200">
                {episode.title || "Episode Title"}
              </span>
            </div>
          </div>
        </div>

        {/* 16:9 Screen */}
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-slate-800/80 flex items-center justify-center">
          {episode.youtubeId ? (
            <iframe
              src={`https://www.youtube.com/embed/${episode.youtubeId}?autoplay=0&rel=0`}
              title={episode.title || "YouTube Preview"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0 block"
            />
          ) : (
            <div className="text-center p-6 space-y-1.5">
              <p className="text-xs font-mono font-bold text-slate-300">
                Paste a YouTube link or video ID to preview playback
              </p>
              <p className="text-[11px] text-slate-500">
                Supports full youtube.com/watch?v=..., youtu.be/..., and shorts URLs
              </p>
            </div>
          )}
        </div>

        {/* TV Bottom Shelf Info */}
        <div className="mt-3 px-2 pt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs border-t border-slate-800/60">
          <div className="space-y-0.5 min-w-0 flex-1">
            <h4 className="font-extrabold text-white text-sm leading-snug truncate">
              {episode.title || "Episode Headline"}
            </h4>
            <p className="text-slate-400 text-xs line-clamp-2">
              {episode.description || "Show notes & episode description appear here."}
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-1.5">
            {episode.duration && (
              <span className="px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold bg-slate-900 text-slate-300 border border-slate-800">
                {episode.duration}
              </span>
            )}
            {episode.tag && (
              <span
                className={`px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold ${
                  episode.isShort
                    ? "bg-pink-950/80 text-[#FA0F9C] border border-pink-800/60"
                    : "bg-sky-950/80 text-[#008BF8] border border-sky-800/60"
                }`}
              >
                {episode.tag}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 3. LIVE CASE STUDY CARD + DOSSIER PREVIEW ──
export function CaseStudyDraftPreview({ item }: { item: CaseStudyItem }) {
  const [mode, setMode] = useState<"card" | "dossier">("dossier");
  const benefitLines = (item.benefits || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
          Live /resources Case Study Output
        </span>
        <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200/80 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setMode("card")}
            className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
              mode === "card"
                ? "bg-white text-[#008BF8] shadow-2xs font-bold"
                : "text-slate-600"
            }`}
          >
            Summary Card
          </button>
          <button
            type="button"
            onClick={() => setMode("dossier")}
            className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
              mode === "dossier"
                ? "bg-white text-[#008BF8] shadow-2xs font-bold"
                : "text-slate-600"
            }`}
          >
            Full Dossier
          </button>
        </div>
      </div>

      {mode === "card" ? (
        <div className="max-w-lg mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 border-b border-slate-100 pb-3.5">
              {item.logo && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.logo}
                  alt={item.client || "Client"}
                  className="h-9 w-auto object-contain"
                />
              )}
              <div>
                <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                  {item.client || "Client Name"}
                </h3>
                <span className="text-[11px] font-mono font-bold text-[#008BF8]">
                  {item.badge || "Partner Badge"}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              {item.subtitle && (
                <div className="text-xs font-semibold text-slate-500">
                  {item.subtitle}
                </div>
              )}
              <h4 className="font-black text-slate-900 text-base leading-snug">
                {item.title || "Case Study Headline"}
              </h4>
            </div>

            {item.results.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {item.results.slice(0, 3).map((res, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center"
                  >
                    <div className="text-sm font-black text-slate-900 font-mono">
                      {res.num || "—"}
                    </div>
                    <div className="text-[9.5px] font-mono text-slate-500 font-bold uppercase truncate mt-0.5">
                      {res.label || "Metric"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 font-mono">
              Attributable Evidence
            </span>
            <span className="px-4 py-2 rounded-full text-[11px] font-bold text-white bg-[#FA0F9C] inline-flex items-center gap-1">
              <span>View Full Case Study</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-lg overflow-hidden text-slate-900">
          <div className="px-5 py-3 border-b border-slate-200/80 flex items-center gap-2.5 bg-white">
            <div className="w-7 h-7 rounded-full bg-sky-50 text-[#008BF8] border border-sky-100 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <div className="font-extrabold text-slate-900 text-xs">Case Study</div>
              <div className="text-[10px] text-slate-500">Customer Success Stories</div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="border-b border-slate-200 pb-4 text-center space-y-2">
              <h2 className="text-2xl font-black text-slate-900 font-serif">
                SaaSNova Case Study
              </h2>
              <div className="text-[11px] font-mono text-slate-500 flex flex-wrap justify-center gap-2">
                <span className="font-semibold">{item.client || "Client Name"}</span>
                <span>|</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                  {item.badge || "AWS Marketplace Partner"}
                </span>
              </div>
            </div>

            {/* Navy Cut Banner */}
            <div className="relative rounded-2xl bg-gradient-to-r from-[#070D1E] via-[#0B1530] to-[#0A1B3B] text-white overflow-hidden p-5 sm:p-6 space-y-3 border border-slate-800">
              <div className="flex items-center gap-2.5 flex-wrap">
                {item.logo && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.logo}
                    alt={item.client || "Logo"}
                    className="h-8 w-auto object-contain"
                  />
                )}
                {item.refCode && (
                  <span className="text-[10px] font-mono font-bold text-slate-300 uppercase">
                    CASE STUDY · {item.refCode}
                  </span>
                )}
                {item.partnerTier && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/10 text-sky-200 border border-white/15">
                    {item.partnerTier}
                  </span>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-black text-white leading-snug">
                {item.title || "Case Headline / Core Result"}
              </h3>
              {item.subtitle && (
                <p className="text-xs text-slate-300 leading-relaxed">
                  {item.subtitle}
                </p>
              )}
            </div>

            {/* 3-4 Metrics Bar */}
            {item.results.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-white border border-slate-200/90">
                {item.results.slice(0, 3).map((res, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-sky-50 text-[#008BF8] border border-sky-100 flex items-center justify-center shrink-0">
                      {i === 0 ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : i === 1 ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <Handshake className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="text-lg font-black text-slate-900 font-mono leading-tight">
                        {res.num || "—"}
                      </div>
                      <div className="text-[11px] text-slate-500">{res.label || "Metric"}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Before & After Transformation Strip */}
            {(item.beforeState || item.afterState) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {item.beforeState && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      Before SaaSNova
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed">{item.beforeState}</p>
                  </div>
                )}
                {item.afterState && (
                  <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700">
                      After SaaSNova
                    </span>
                    <p className="text-xs text-emerald-950 leading-relaxed">{item.afterState}</p>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 space-y-4">
                {item.challenge && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-extrabold text-slate-900 text-xs">
                      <Target className="w-4 h-4 text-[#FA0F9C]" />
                      <span>The Challenge</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed pl-6">
                      {item.challenge}
                    </p>
                  </div>
                )}

                {item.solution && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-extrabold text-slate-900 text-xs">
                      <Lightbulb className="w-4 h-4 text-[#008BF8]" />
                      <span>Our Approach</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed pl-6">
                      {item.solution}
                    </p>
                  </div>
                )}

                {benefitLines.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 font-extrabold text-slate-900 text-xs">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      <span>The Results</span>
                    </div>
                    <ul className="space-y-1.5 pl-6">
                      {benefitLines.map((line, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 space-y-3">
                {item.quoteText && (
                  <div className="p-5 rounded-2xl bg-sky-50/50 border border-sky-100 space-y-3">
                    <div className="text-3xl font-black text-[#FA0F9C] leading-none font-serif">
                      &ldquo;
                    </div>
                    <p className="text-xs font-medium text-slate-800 italic leading-relaxed">
                      {item.quoteText}
                    </p>
                    {(item.quoteAuthor || item.quoteRole) && (
                      <div className="pt-2.5 border-t border-sky-200/50">
                        <div className="text-xs font-bold text-slate-900">
                          {item.quoteAuthor || item.client}
                        </div>
                        {item.quoteRole && (
                          <div className="text-[11px] text-slate-500">{item.quoteRole}</div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {item.situation && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                    <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#008BF8]">
                      Initial State &amp; Context
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{item.situation}</p>
                  </div>
                )}
              </div>
            </div>

            {item.fullContent && item.fullContent.trim() && (
              <div className="pt-4 border-t border-slate-200 space-y-2">
                {renderMarkdownBlocks(item.fullContent)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── 4. LIVE EVENT VIP PASS / BADGE PREVIEW ──
export function EventDraftPreview({ event }: { event: EventItem }) {
  if (event.isUpcoming) {
    return (
      <div className="space-y-3">
        <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
          Live /resources Upcoming Event VIP Boarding Pass Preview
        </div>

        <div className="relative rounded-3xl bg-gradient-to-br from-[#E8F4FD] via-[#F2F8FE] to-[#DDF0FD] border-2 border-[#BAE6FD] shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-8 p-6 space-y-4">
              {event.location && (
                <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#FA0F9C] text-white">
                  {event.location}
                </span>
              )}
              <h4 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                {event.title || "Upcoming Event Title"}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {event.description || "Event summary and networking agenda..."}
              </p>
              <div className="relative w-full h-40 rounded-2xl overflow-hidden bg-slate-900 border border-sky-200/90 flex items-center justify-center">
                {event.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={event.image}
                    alt={event.title || "Venue"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[11px] font-mono text-slate-400">
                    Venue photo placeholder
                  </span>
                )}
              </div>
            </div>

            <div className="lg:col-span-4 bg-white/95 border-t lg:border-t-0 lg:border-l-2 lg:border-dashed border-sky-300/80 p-5 flex flex-col justify-between space-y-4 relative">
              <div className="space-y-3">
                <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#FA0F9C] border-b border-slate-200/90 pb-2">
                  VIP Pass
                </div>
                <ul className="space-y-2 text-xs font-semibold text-slate-800">
                  <li className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#008BF8] shrink-0" />
                    <span>{event.date || "Date & Time"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#FA0F9C] shrink-0 mt-0.5" />
                    <span>{event.venue || event.location || "Venue Details"}</span>
                  </li>
                </ul>
              </div>

              <span className="w-full py-2.5 px-4 rounded-full font-bold text-xs text-white bg-[#FA0F9C] flex items-center justify-center gap-1.5">
                <span>{event.ctaText || "Request Your Spot"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
        Live /resources Recent Event Conference Badge Preview
      </div>
      <div className="max-w-md mx-auto bg-white rounded-3xl border-2 border-slate-200/90 shadow-md p-6 flex flex-col justify-between space-y-4">
        <div className="w-14 h-2.5 rounded-full bg-slate-200 border border-slate-300 mx-auto -mt-1 shadow-inner" />
        <div className="space-y-2.5">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold border border-slate-300 text-slate-700 bg-white">
            {event.tag || event.date || "Recent"}
          </span>
          <h4 className="text-lg font-black text-slate-900 leading-snug">
            {event.title || "Event / Summit Headline"}
          </h4>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {event.description || "Key takeaways or recap from this summit..."}
          </p>
        </div>
        {event.externalLink && (
          <div className="pt-3 border-t border-slate-100 text-xs font-bold text-[#008BF8] inline-flex items-center gap-1.5">
            <span>{event.ctaText || "Learn more"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        )}
      </div>
    </div>
  );
}

// ── 5. LIVE BROADSHEET NEWSPAPER PREVIEW ──
export function NewsDraftPreview({ item }: { item: NewsItem }) {
  const lead = item.summary || "Official announcement lead paragraph appears here in broadsheet serif type.";
  return (
    <div className="space-y-4">
      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
        Live /resources Newspaper Broadsheet Card Preview
      </div>

      <article className="relative bg-[#FAF8F5] text-stone-900 border border-stone-300 shadow-lg rounded-xs p-6 space-y-4">
        <div className="text-center space-y-1.5 pb-1">
          <h3 className="font-serif text-2xl sm:text-3xl font-black tracking-tight text-stone-950 uppercase leading-none">
            SAASNOVA DISPATCH
          </h3>
          <div className="space-y-[3px] pt-1">
            <div className="h-[3px] bg-stone-900 w-full" />
            <div className="h-[1px] bg-stone-900 w-full" />
          </div>
        </div>

        <h4 className="font-serif text-lg sm:text-xl font-black text-stone-950 leading-tight">
          {item.title || "Press Release Headline"}
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-2 text-stone-800 font-serif text-xs leading-relaxed border-t border-stone-300">
          <div className="sm:col-span-7 space-y-1.5">
            <div className="font-mono font-bold text-[10px] uppercase tracking-wider text-stone-600 border-b border-stone-200 pb-0.5">
              TOP NEWS
            </div>
            <p className="line-clamp-5">
              <span className="float-left text-2xl font-black font-serif text-stone-950 leading-none pr-1.5 pt-0.5">
                {lead.charAt(0)}
              </span>
              {lead.slice(1)}
            </p>
          </div>

          <div className="sm:col-span-5 border-t sm:border-t-0 sm:border-l border-stone-300 pt-3 sm:pt-0 sm:pl-4 space-y-1.5 font-sans">
            <div className="font-mono font-bold text-[10px] uppercase tracking-wider text-stone-600 border-b border-stone-200 pb-0.5">
              RELEASE BRIEF
            </div>
            <p className="text-[11px] font-semibold text-stone-800 flex items-center gap-1.5">
              <Newspaper className="w-3.5 h-3.5 text-stone-600 shrink-0" />
              <span>{item.category || "Press Release"}</span>
            </p>
            <p className="text-[11px] text-stone-600 flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-stone-500 shrink-0" />
              <span>{item.location || "Location"} · {item.date || "Date"}</span>
            </p>
            {item.url && (
              <p className="text-[10.5px] font-mono text-[#008BF8] truncate flex items-center gap-1 pt-1">
                <ExternalLink className="w-3 h-3 shrink-0" />
                <span className="truncate">{item.url}</span>
              </p>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-stone-800 flex items-center justify-between">
          <span className="text-[10px] font-mono tracking-wider uppercase text-stone-500 font-medium">
            Section A · Page 1
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900 font-serif">
            <span>Read Full Edition</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </article>
    </div>
  );
}

// ── 6. SHARED MEDIA VAULT ASSET PICKER PANEL ──
interface ResourceMediaPickerDrawerProps {
  title: string;
  assets: MediaAssetItem[];
  selectedSrc: string;
  onSelect: (src: string) => void;
  onClose: () => void;
}

export function ResourceMediaPickerDrawer({
  title,
  assets,
  selectedSrc,
  onSelect,
  onClose,
}: ResourceMediaPickerDrawerProps) {
  const [filterCat, setFilterCat] = useState<string>("all");
  const visibleAssets =
    filterCat === "all" ? assets : assets.filter((a) => a.category === filterCat);

  return (
    <div className="p-3.5 rounded-xl border border-sky-200 bg-sky-50/70 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <ImageIcon className="w-3.5 h-3.5 text-[#008BF8]" />
          <span>{title}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {[
          { id: "all", label: "All Vault" },
          { id: "event_media", label: "Events & Stages" },
          { id: "client_logos", label: "Client Logos" },
          { id: "cloud_partners", label: "Cloud Partners" },
          { id: "strategic_alliances", label: "Alliances" },
          { id: "headshots", label: "Portraits" },
        ].map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilterCat(cat.id)}
            className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold transition cursor-pointer ${
              filterCat === cat.id
                ? "bg-[#0F1923] text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:border-[#008BF8]"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {visibleAssets.length === 0 ? (
        <p className="text-[11px] text-slate-500 italic py-3 text-center">
          No assets in this Media Vault category yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto pr-0.5">
          {visibleAssets.map((asset) => {
            const active = selectedSrc === asset.src;
            return (
              <button
                key={asset.id}
                type="button"
                onClick={() => onSelect(asset.src)}
                className={`p-2 rounded-lg border text-left transition cursor-pointer bg-white ${
                  active
                    ? "border-[#008BF8] ring-2 ring-[#008BF8]/20"
                    : "border-slate-200 hover:border-[#008BF8]"
                }`}
              >
                <div className="h-12 w-full rounded bg-[#F5F7FB] flex items-center justify-center p-1 mb-1 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.src}
                    alt={asset.alt}
                    className="max-h-10 max-w-full object-contain"
                  />
                </div>
                <div className="text-[10.5px] font-semibold text-slate-800 truncate">
                  {asset.name}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

