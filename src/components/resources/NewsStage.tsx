"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Newspaper,
  BookOpen,
  ExternalLink,
  ArrowRight,
  ArrowLeft,
  X,
  Calendar,
  MapPin,
  Building,
  Quote,
  CheckCircle2,
  ChevronRight,
  FoldHorizontal,
  Maximize2,
  Share2,
} from "lucide-react";
import type { NewsItem } from "./resourcesData";
import type { NewsArticle } from "./newsArticles";
import { DEFAULT_CHANNEL_COPY, type ResourceChannelCopy } from "./channelCopy";

function resolveArticle(item: NewsItem): NewsArticle {
  const a = item.article;
  const fallbackWire = item.url
    ? {
        source: `${item.category} · SaaSNova Ecosystem Wire`,
        contact: "jen@saasnova.ai",
        distribution: ["Cloud Marketplaces", "Partner Alliances"],
        originalUrl: item.url,
      }
    : undefined;
  return {
    ...a,
    masthead: a?.masthead || "THE SAASNOVA DISPATCH",
    volume: a?.volume || "OFFICIAL RELEASE",
    issueDate: a?.issueDate || item.date || "2026",
    deck: a?.deck || item.summary,
    dateline: a?.dateline || (item.location || "SAASNOVA HQ").toUpperCase(),
    leadParagraph: a?.leadParagraph || item.summary,
    paragraphs: a?.paragraphs || [],
    quotes: a?.quotes || [],
    deliverables: a?.deliverables?.length ? a.deliverables : undefined,
    wireMeta: a?.wireMeta || fallbackWire,
  };
}

interface NewsStageProps {
  initialNewsId?: string;
  newsItems: NewsItem[];
  copy?: ResourceChannelCopy;
}

export default function NewsStage({ initialNewsId, newsItems, copy }: NewsStageProps) {
  const [filter, setFilter] = useState<string>("all");
  const [activeArticleId, setActiveArticleId] = useState<string | null>(() =>
    newsItems.some((n) => n.id === initialNewsId) ? initialNewsId! : null
  );
  const [readerTab, setReaderTab] = useState<"broadsheet" | "wire">("broadsheet");

  const dossierRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to top of dossier whenever a news/press article opens
  useEffect(() => {
    if (activeArticleId) {
      const scrollToTop = () => {
        const stageEl = dossierRef.current || document.getElementById("resources-stage");
        if (stageEl) {
          const y = stageEl.getBoundingClientRect().top + window.pageYOffset - 90;
          window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      };
      scrollToTop();
      const timer = setTimeout(scrollToTop, 60);
      return () => clearTimeout(timer);
    }
  }, [activeArticleId]);

  const activeItem = newsItems.find((n) => n.id === activeArticleId) || null;
  const activeArticle: NewsArticle | null = activeItem ? resolveArticle(activeItem) : null;

  const handleCloseArticle = () => {
    setActiveArticleId(null);
    const stageEl = document.getElementById("resources-stage");
    if (stageEl) {
      const y = stageEl.getBoundingClientRect().top + window.pageYOffset - 90;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  const handleNextArticle = (nextId: string) => {
    setActiveArticleId(nextId);
    setReaderTab("broadsheet");
    const stageEl = dossierRef.current || document.getElementById("resources-stage");
    if (stageEl) {
      const y = stageEl.getBoundingClientRect().top + window.pageYOffset - 90;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  // Next article calculation for footer strip
  const currentIdx = activeArticleId
    ? newsItems.findIndex((n) => n.id === activeArticleId)
    : -1;
  const nextItem =
    currentIdx !== -1 && currentIdx < newsItems.length - 1
      ? newsItems[currentIdx + 1]
      : newsItems[0];

  const filtered = newsItems.filter((item) => {
    if (filter === "all") return true;
    if (filter === "press-release") return item.category.toLowerCase().includes("press");
    if (filter === "partnerships") return item.category.toLowerCase().includes("partner");
    return true;
  });

  const currentItem = activeItem || newsItems[0];
  const currentArticle = activeArticle || (currentItem ? resolveArticle(currentItem) : null);

  if (!currentItem || !currentArticle) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-14 text-center text-sm font-semibold text-slate-500">
        New announcements are on the way. Check back soon.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ══════════════════════════════════════════════════════════════════════════
          VIEW 1: THE FULL DOSSIER CONTAINER (Matching Blog & Case Studies Exact Size)
         ══════════════════════════════════════════════════════════════════════════ */}
      <div
        id="news-dossier-stage"
        ref={dossierRef}
        style={{ display: activeItem && activeArticle ? "block" : "none" }}
        className="space-y-8 animate-fadeIn scroll-mt-24"
      >
        {/* Full Dossier Card Container */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden text-slate-900">

          {/* 1. Header Bar: Icon + News & Press / THE SAASNOVA DISPATCH + Format Toggles + Close X */}
          <div className="px-6 sm:px-8 py-4 border-b border-slate-200/90 bg-white flex flex-wrap items-center justify-between gap-4 select-none">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-pink-50 text-[#FA0F9C] border border-pink-100 flex items-center justify-center shrink-0">
                <Newspaper className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold text-slate-900 text-sm leading-tight">
                  News &amp; Press Releases
                </div>
                <div className="text-xs text-slate-500 font-normal">
                  Official Wire &amp; Ecosystem Dispatches
                </div>
              </div>
            </div>

            {/* Right: Format Switcher & Close Button */}
            <div className="flex items-center gap-2">
              <div className="p-1 rounded-full bg-slate-100 border border-slate-200 inline-flex items-center gap-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setReaderTab("broadsheet")}
                  className={`px-3 py-1.5 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${readerTab === "broadsheet"
                    ? "bg-slate-900 text-white shadow-xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Broadsheet Edition</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReaderTab("wire")}
                  className={`px-3 py-1.5 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${readerTab === "wire"
                    ? "bg-[#008BF8] text-white shadow-xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Live Webpage Embed</span>
                </button>
              </div>

              {/* Close Button */}
              <button
                type="button"
                id="news-close-dossier-btn"
                onClick={handleCloseArticle}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors px-3 py-1.5 rounded-full hover:bg-slate-100 border border-slate-200/70 cursor-pointer"
                aria-label="Close dossier"
              >
                <span>Close</span>
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* 2. Main Dossier Body */}
          <div className="p-6 sm:p-10 space-y-8 bg-[#FDFCF8]">
            {readerTab === "broadsheet" ? (
              /* ── FORMAT A: THE NEWSPAPER BROADSHEET EDITORIAL ── */
              <div className="space-y-8">
                {/* ── MASTHEAD & DATELINE BANNER ── */}
                <div className="text-center space-y-2 border-b-4 border-double border-stone-900 pb-5">
                  <div className="flex items-center justify-between text-[11px] font-mono font-bold text-stone-600 uppercase tracking-widest border-b border-stone-300 pb-1.5">
                    <span>{currentArticle.volume}</span>
                    <span className="font-black text-slate-900">{currentArticle.issueDate}</span>
                    <span>CIRCULATION: GLOBAL ISVS</span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-widest uppercase text-slate-900 pt-2">
                    {currentArticle.masthead}
                  </h1>

                  <div className="border-t border-b border-stone-800 py-1 text-[11px] font-serif italic text-stone-600 tracking-wide">
                    &ldquo;All the Cloud GTM News That Accelerates Marketplace Revenue&rdquo; &middot; Published in New York &middot; Official Ecosystem Wire
                  </div>
                </div>

                {/* ── MAIN ARTICLE HEADLINE & SUBDECK ── */}
                <div className="space-y-3">
                  <h2 className="font-serif text-2xl sm:text-4xl font-black text-slate-900 leading-tight tracking-tight">
                    {currentItem.title}
                  </h2>
                  <p className="font-serif text-base sm:text-lg text-stone-700 leading-relaxed italic border-l-4 border-stone-400 pl-4 py-1">
                    {currentArticle.deck}
                  </p>
                </div>

                {/* ── BYLINE & WIRE METADATA ── */}
                <div className="flex flex-wrap items-center justify-between gap-2 py-2 border-t border-b border-stone-300 text-xs font-mono text-stone-600">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 uppercase">By Cloud GTM Editorial Desk</span>
                    <span>&middot;</span>
                    <span>{currentArticle.dateline}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-stone-500">
                    <Building className="w-3.5 h-3.5" />
                    <span>{currentItem.category}</span>
                  </div>
                </div>

                {/* ── 2-COLUMN BROADSHEET BODY WITH DROP CAP ── */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

                  {/* Left Column (7 cols): Main Story Body */}
                  <div className="md:col-span-7 space-y-5 font-serif text-stone-800 text-[15px] sm:text-base leading-relaxed text-justify">

                    {/* Opening Lead Paragraph with Vintage Drop Cap */}
                    <p className="first-letter:text-5xl first-letter:font-serif first-letter:font-black first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-slate-900 first-letter:leading-none">
                      <span className="font-sans font-bold text-slate-900 uppercase tracking-wider text-xs mr-2">
                        {currentArticle.dateline} &mdash;
                      </span>
                      {currentArticle.leadParagraph}
                    </p>

                    {currentArticle.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}

                    {/* Deliverables / Workstream Breakdown */}
                    {currentArticle.deliverables && (
                      <div className="pt-4 space-y-3 font-sans">
                        <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-[#008BF8] border-b border-sky-200 pb-1">
                          Key Workstreams &amp; Deliverables
                        </h4>
                        <div className="space-y-2.5">
                          {currentArticle.deliverables.map((d, i) => (
                            <div key={i} className="p-3.5 rounded-xl bg-stone-100 border border-stone-300/80">
                              <div className="text-xs font-bold text-slate-900">{d.title}</div>
                              <div className="text-[12.5px] text-stone-600 mt-0.5 leading-normal">{d.description}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column (5 cols): Photo Frame & Quotes Callout Boxes */}
                  <div className="md:col-span-5 space-y-6">
                    {/* Newsprint Photo Card */}
                    <div className="p-3 bg-stone-100 border-2 border-stone-300 rounded-xl space-y-2">
                      <div className="relative w-full h-44 bg-white rounded-lg border border-stone-300 p-3 flex items-center justify-center">
                        <Image
                          src={currentItem.image}
                          alt={currentItem.title}
                          width={280}
                          height={120}
                          className="max-h-24 max-w-full object-contain filter contrast-105"
                        />
                      </div>
                      <p className="text-[11px] font-mono text-stone-600 leading-tight">
                        <strong>Official Media Graphic:</strong> Joint announcement syndicated across global partner networks.
                      </p>
                    </div>

                    {/* Executive Quotes */}
                    <div className="space-y-4">
                      {currentArticle.quotes.map((q, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-white border-2 border-stone-300 shadow-xs space-y-2 relative"
                        >
                          <Quote className="w-5 h-5 text-[#FA0F9C]/40 absolute top-3 right-3" />
                          <p className="font-serif italic text-sm text-stone-800 leading-relaxed">
                            &ldquo;{q.quote}&rdquo;
                          </p>
                          <div className="pt-2 border-t border-stone-200 text-xs font-sans">
                            <div className="font-bold text-slate-900">{q.speaker}</div>
                            <div className="text-stone-500 text-[11px]">{q.role}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Wire Syndicate Meta Box */}
                    {currentArticle.wireMeta && (
                      <div className="p-4 rounded-xl bg-stone-100 border border-stone-300 text-xs font-mono space-y-2 text-stone-600">
                        <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                          Wire Distribution Details
                        </div>
                        <div><strong>Source:</strong> {currentArticle.wireMeta.source}</div>
                        <div><strong>Media Desk:</strong> {currentArticle.wireMeta.contact}</div>
                        <div><strong>Channels:</strong> {currentArticle.wireMeta.distribution.join(" · ")}</div>
                      </div>
                    )}
                  </div>

                </div>

                {/* End of Dispatch Marker */}
                <div className="border-t-2 border-stone-900 pt-3 text-center text-xs font-mono text-stone-500">
                  &mdash; END OF DISPATCH &middot; OFFICIAL SAASNOVA WIRE ARCHIVE &mdash;
                </div>
              </div>
            ) : (
              /* ── FORMAT B: LIVE EMBEDDED WEBPAGE FRAME ── */
              <div className="space-y-4 animate-fadeIn">
                {/* Embed Banner Header */}
                <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-mono font-bold text-[#008BF8] uppercase tracking-wider flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#008BF8] animate-ping" />
                      Live In-Situ Webpage Embed
                    </div>
                    <p className="text-slate-600 font-normal text-[11.5px]">
                      Interactive live webpage embedded directly inside the SaaSNova dossier.
                    </p>
                  </div>
                  <Link
                    href={currentItem.url}
                    target={currentItem.isExternal ? "_blank" : undefined}
                    rel={currentItem.isExternal ? "noopener noreferrer" : undefined}
                    className="self-start sm:self-auto px-3.5 py-1.5 rounded-lg font-bold text-white bg-[#008BF8] hover:bg-[#0070c7] shadow-xs flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    <span>Open in Full Tab</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Live Embedded Webpage Frame Container */}
                <div className="rounded-2xl border-2 border-stone-300 bg-white shadow-xl overflow-hidden flex flex-col">
                  {/* Browser Address Bar Simulation */}
                  <div className="bg-stone-100 border-b border-stone-300 px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-mono text-stone-500">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      <span className="ml-2 px-3 py-0.5 rounded bg-white border border-stone-200 text-stone-700 truncate max-w-sm sm:max-w-md">
                        {currentItem.url}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      LIVE EMBED
                    </span>
                  </div>

                  {/* The Live Interactive Iframe */}
                  <div className="relative w-full h-[72vh] bg-stone-50">
                    <iframe
                      src={
                        currentItem.isExternal
                          ? `/api/proxy-wire?url=${encodeURIComponent(currentItem.url)}`
                          : currentItem.url
                      }
                      title={currentItem.title}
                      className="w-full h-full border-0 bg-white"
                      sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 3. Footer Strip: Back to All News & Read Next Dispatch (Matching Blog & Case Studies) */}
            <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans">
              <button
                type="button"
                onClick={handleCloseArticle}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to All News &amp; Press</span>
              </button>

              {nextItem && (
                <button
                  type="button"
                  onClick={() => handleNextArticle(nextItem.id)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold !text-white bg-[#FA0F9C] hover:bg-[#E60085] transition-all flex items-center gap-2 cursor-pointer shadow-xs hover:shadow-md hover:scale-[1.02]"
                >
                  <span>Read Next Dispatch</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════════
          VIEW 2: FOLDED BROADSHEET NEWSPAPER CARDS GRID
         ══════════════════════════════════════════════════════════════════════════ */}
      <div
        id="news-grid-stage"
        style={{ display: activeItem && activeArticle ? "none" : "block" }}
        className="space-y-6 animate-fadeIn max-w-5xl mx-auto"
      >
      {/* ── 1. CLEAN STREAMLINED UTILITY BAR ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
            {copy?.headline ?? DEFAULT_CHANNEL_COPY["news"].headline}
          </h2>
          <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-pink-50 text-[#FA0F9C] border border-pink-200/80 flex items-center gap-1.5 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FA0F9C] animate-pulse" />
            <span>{copy?.eyebrow ?? DEFAULT_CHANNEL_COPY["news"].eyebrow}</span>
          </span>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none select-none">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${filter === "all"
              ? "bg-[#008BF8] text-white shadow-xs"
              : "bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/80"
              }`}
          >
            All News
          </button>
          <button
            type="button"
            onClick={() => setFilter("press-release")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${filter === "press-release"
              ? "bg-[#008BF8] text-white shadow-xs"
              : "bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/80"
              }`}
          >
            Press Releases
          </button>
          <button
            type="button"
            onClick={() => setFilter("partnerships")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${filter === "partnerships"
              ? "bg-[#008BF8] text-white shadow-xs"
              : "bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/80"
              }`}
          >
            Alliances
          </button>
        </div>
      </div>

      {/* ── 3. AUTHENTIC BROADSHEET NEWSPAPER CARDS (Pure Editorial Print) ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch pt-2">
        {filtered.map((item) => {
          const fullArt = item.article;
          const mastheadTitle = fullArt?.cardMasthead || "SAASNOVA DISPATCH";
          const leadParagraph = fullArt?.leadParagraph || item.summary || "";

          return (
            <article
              key={item.id}
              data-news-id={item.id}
              onClick={() => {
                setActiveArticleId(item.id);
                setReaderTab("broadsheet");
              }}
              className="group relative bg-[#FAF8F5] text-stone-900 border border-stone-300 shadow-[0_8px_30px_rgba(0,0,0,0.06),0_2px_4px_rgba(0,0,0,0.03)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.12)] transition-shadow duration-200 flex flex-col justify-between overflow-visible cursor-pointer select-none rounded-xs p-6 sm:p-7"
            >
              {/* Stacked Paper Sheets Underneath (Authentic Layered Paper Stack from Reference Image) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1.5 -right-1 left-2 h-4 bg-[#F3EFE6] border border-stone-300/80 -z-10 rounded-xs shadow-2xs rotate-[0.3deg]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -right-2 left-4 h-4 bg-[#EDE8DC] border border-stone-300/70 -z-20 rounded-xs shadow-xs -rotate-[0.4deg]"
              />

              {/* ── 1. VINTAGE MASTHEAD (Exact Match to Reference Photo) ── */}
              <div className="text-center space-y-1.5 pb-2">
                {/* Giant Centered Newspaper Title at the very top */}
                <h3 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-stone-950 uppercase pt-1 pb-0.5 leading-none">
                  {mastheadTitle}
                </h3>

                {/* Classic Double-Rule Newspaper Borders (Thick Top Line + Thin Bottom Line) */}
                <div className="space-y-[3px] pt-1 pb-1">
                  <div className="h-[3px] bg-stone-900 w-full" />
                  <div className="h-[1px] bg-stone-900 w-full" />
                </div>
              </div>

              {/* ── 2. NEWSPAPER COLUMNS ── */}
              <div className="pt-2 space-y-3">
                {/* Headline */}
                <h4 className="font-serif text-xl sm:text-[22px] font-black text-stone-950 leading-tight tracking-tight">
                  {item.title}
                </h4>

                {/* Newspaper 2-Column Journalistic Layout */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-2 text-stone-800 font-serif text-[12.5px] leading-relaxed border-t border-stone-300">
                  {/* Left Column: TOP NEWS (Lead Story with Drop Cap) */}
                  <div className="sm:col-span-7 space-y-1.5">
                    <div className="font-mono font-bold text-[10px] uppercase tracking-wider text-stone-600 border-b border-stone-200 pb-0.5">
                      TOP NEWS
                    </div>
                    <p className="line-clamp-5">
                      <span className="float-left text-3xl font-black font-serif text-stone-950 leading-none pr-1.5 pt-0.5">
                        {leadParagraph.charAt(0)}
                      </span>
                      {leadParagraph.slice(1)}
                    </p>
                  </div>

                  {/* Right Column: EXECUTIVE BRIEF */}
                  <div className="sm:col-span-5 border-t sm:border-t-0 sm:border-l border-stone-300 pt-3 sm:pt-0 sm:pl-4 space-y-1.5">
                    <div className="font-mono font-bold text-[10px] uppercase tracking-wider text-stone-600 border-b border-stone-200 pb-0.5">
                      EXECUTIVE BRIEF
                    </div>
                    <div className="space-y-1.5 text-[11px] font-sans text-stone-700 italic">
                      {fullArt?.briefQuote ? (
                        <>
                          <p className="line-clamp-4">“{fullArt.briefQuote}”</p>
                          {fullArt.briefAttribution && (
                            <div className="font-mono font-bold text-[9.5px] text-stone-500 not-italic uppercase pt-1">
                              — {fullArt.briefAttribution}
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <p className="not-italic font-semibold text-stone-800">
                            {item.category}
                          </p>
                          <p className="not-italic text-stone-600">
                            {item.location} · {item.date}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ── 3. BOTTOM ACTION BAR ── */}
              <div className="pt-3 mt-3 border-t border-stone-800 flex items-center justify-between">
                <span className="text-[10px] font-mono tracking-wider uppercase text-stone-500 font-medium">
                  Section A · Page 1
                </span>

                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900 font-serif">
                  <span>Read Full Edition</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </article>
          );
        })}
      </div>

    </div>
    </div>
  );
}
