"use client";

import React, { useCallback, useState, useEffect, Suspense } from "react";
import { useSolutionHashNavigation } from "@/lib/scrollNavigation";
import { useRouter, useSearchParams } from "next/navigation";
import FinalCTA, { type FinalCTAData } from "@/components/FinalCTA";
import ResourceStudioSwitcher from "@/components/resources/ResourceStudioSwitcher";
import BlogStage from "@/components/resources/BlogStage";
import TvShowStage from "@/components/resources/TvShowStage";
import CaseStudiesStage from "@/components/resources/CaseStudiesStage";
import EventsStage from "@/components/resources/EventsStage";
import NewsStage from "@/components/resources/NewsStage";
import {
  ResourcesChannelBarMobile,
  ResourcesHeroMobile,
} from "@/components/mobile/ResourcesMobile";
import type {
  ResourceView,
  ShowEpisode,
  CaseStudyItem,
  EventItem,
  NewsItem,
} from "@/components/resources/resourcesData";
import type { FullBlogArticle } from "@/components/resources/blogFullArticles";
import type { WebsitePageContent } from "@/types/admin";
import { resolveChannelCopy } from "@/components/resources/channelCopy";

interface ResourcesHubClientProps {
  pageContent: WebsitePageContent | null;
  finalCta?: FinalCTAData | null;
  articles: FullBlogArticle[];
  episodes: ShowEpisode[];
  caseStudies: CaseStudyItem[];
  events: EventItem[];
  news: NewsItem[];
}

const RESOURCES_HASH_IDS = ["resources-hero", "resources-workspace", "resources-cta"] as const;

function ResourcesHubInner({
  pageContent,
  finalCta,
  articles,
  episodes,
  caseStudies,
  events,
  news,
}: ResourcesHubClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const channelCopy = resolveChannelCopy(pageContent?.sections);
  const closingSection = pageContent?.sections?.find((s) => s.id === "closing-cta");
  const closingCta: FinalCTAData | null | undefined = finalCta
    ? {
        ...finalCta,
        headline: closingSection?.headline?.trim() || finalCta.headline,
        subtitle: closingSection?.subtitle?.trim() || finalCta.subtitle,
      }
    : finalCta;

  const viewParam = searchParams.get("view") as ResourceView | null;
  const articleParam = searchParams.get("article") || undefined;
  const caseParam = searchParams.get("case") || undefined;
  const newsParam = searchParams.get("news") || undefined;
  const episodeParam = searchParams.get("episode") || undefined;
  const handleSectionSelect = useCallback(() => {}, []);
  useSolutionHashNavigation(RESOURCES_HASH_IDS, handleSectionSelect);

  const validViews: ResourceView[] = [
    "blog",
    "show",
    "case-studies",
    "webinars",
    "events",
    "news",
  ];

  const isWebinarsRoute = viewParam === "webinars";

  const [activeView, setActiveView] = useState<ResourceView>(() => {
    if (viewParam === "webinars") return "show";
    if (viewParam && validViews.includes(viewParam)) {
      return viewParam;
    }
    return "blog";
  });

  useEffect(() => {
    if (viewParam === "webinars") {
      setActiveView("show");
    } else if (viewParam && validViews.includes(viewParam)) {
      setActiveView(viewParam);
    }
  }, [viewParam]);

  const handleViewChange = (view: ResourceView) => {
    setActiveView(view);
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", view);
    params.delete("article");
    params.delete("case");
    params.delete("news");
    params.delete("episode");
    router.replace(`/resources?${params.toString()}`, { scroll: false });

    if (typeof window !== "undefined") {
      const stageEl = document.getElementById("resources-stage");
      if (stageEl) {
        const rect = stageEl.getBoundingClientRect();
        if (rect.top < 70) {
          const y = stageEl.getBoundingClientRect().top + window.pageYOffset - 90;
          window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        }
      }
    }
  };

  const heroEyebrow = pageContent?.heroEyebrow || "SaaSNova Media Network";
  const heroTitle =
    pageContent?.heroTitle || "Learn how ISVs sell through AWS Marketplace.";
  const heroSubtitle =
    pageContent?.heroSubtitle ||
    "Watch The Jen GTM Show, read our latest updates, see where we'll be next, and get the Nova Brief in your inbox.";

  return (
    <main className="relative min-h-screen text-slate-900 pb-0 overflow-x-clip">
      {/* ── ATMOSPHERIC SITE BACKDROP ── */}
      <div className="absolute inset-0 bg-white -z-20" />
      <div className="absolute top-0 left-[10%] w-[500px] h-[500px] rounded-full bg-gradient-to-br from-[#008BF8]/15 via-[#008BF8]/5 to-transparent blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-10 right-[8%] w-[480px] h-[480px] rounded-full bg-gradient-to-bl from-[#FA0F9C]/12 via-[#FA0F9C]/4 to-transparent blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-[40%] left-[5%] w-[460px] h-[460px] rounded-full bg-gradient-to-tr from-[#008BF8]/12 via-[#008BF8]/4 to-transparent blur-[130px] pointer-events-none -z-10" />
      <div className="absolute top-[60%] right-[5%] w-[460px] h-[460px] rounded-full bg-gradient-to-tl from-[#FA0F9C]/12 via-[#FA0F9C]/4 to-transparent blur-[130px] pointer-events-none -z-10" />
      <div className="absolute inset-0 bg-grid-checks opacity-65 pointer-events-none -z-10" />

      {/* 1. HERO MASTHEAD */}
      <ResourcesHeroMobile eyebrow={heroEyebrow} title={heroTitle} subtitle={heroSubtitle} />
      <section
        id="resources-hero"
        className="hidden lg:block relative px-4 sm:px-6 lg:px-8 -mt-[60px] sm:-mt-[62px] pt-[86px] sm:pt-[96px] pb-2 sm:pb-3 overflow-hidden select-none"
      >
        <div className="relative z-10 max-w-7xl mx-auto">
          <div
            style={{
              background:
                "linear-gradient(135deg, #BAE6FD 0%, #CEEAFE 30%, #E2F2FE 60%, #EDF6FE 85%, #F2F8FE 100%)",
              boxShadow:
                "0 24px 50px -12px rgba(15, 23, 42, 0.14), 0 12px 28px -8px rgba(0, 139, 248, 0.18), 0 4px 12px rgba(15, 23, 42, 0.05), inset 0 2px 1px rgba(255, 255, 255, 0.95), inset 0 -2px 3px rgba(0, 139, 248, 0.12)",
            }}
            className="relative overflow-hidden rounded-tl-[44px] sm:rounded-tl-[60px] rounded-br-[44px] sm:rounded-br-[60px] rounded-tr-[20px] rounded-bl-[20px] px-6 py-6 sm:px-8 sm:py-7 lg:px-10 lg:py-8"
          >
            <div className="pointer-events-none absolute -top-16 left-1/3 w-[450px] h-[220px] rounded-full bg-white/70 blur-[60px]" />
            <div className="pointer-events-none absolute -bottom-10 right-10 w-[400px] h-[200px] rounded-full bg-[#008BF8]/15 blur-[80px]" />
            <div className="pointer-events-none absolute top-4 right-1/4 w-[300px] h-[150px] rounded-full bg-[#FA0F9C]/10 blur-[70px]" />

            <div className="relative z-10 space-y-3 max-w-6xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-sky-300/80 text-xs font-mono font-bold uppercase tracking-wider text-slate-800 shadow-sm backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
                <span>{heroEyebrow}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-[40px] font-black tracking-tight text-slate-900 leading-tight">
                {heroTitle}
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-700 font-normal leading-relaxed max-w-3xl">
                {heroSubtitle}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MAIN DYNAMIC WORKSPACE */}
      <section id="resources-workspace" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-4 sm:pt-5 pb-8 lg:pb-16">
        <ResourcesChannelBarMobile activeView={activeView} onViewChange={handleViewChange} copy={channelCopy} />

        <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-10">
          <aside className="hidden lg:block w-72 xl:w-80 shrink-0 sticky top-24 self-start">
            <ResourceStudioSwitcher
              variant="sidebar"
              activeView={activeView}
              onViewChange={handleViewChange}
              copy={channelCopy}
            />
          </aside>

          <div id="resources-stage" className="flex-1 min-w-0 w-full min-h-[500px] scroll-mt-24">
            <div id="stage-blog" style={{ display: activeView === "blog" ? "block" : "none" }}>
              <BlogStage initialArticleSlug={articleParam} articles={articles} copy={channelCopy.blog} />
            </div>
            <div id="stage-show" style={{ display: activeView === "show" ? "block" : "none" }}>
              <TvShowStage
                key={`${isWebinarsRoute ? "webinars" : "show"}-${episodeParam || ""}`}
                initialEpisodeId={episodeParam}
                initialFilter={isWebinarsRoute ? "webinars" : undefined}
                episodes={episodes}
                copy={channelCopy.show}
              />
            </div>
            <div id="stage-case-studies" style={{ display: activeView === "case-studies" ? "block" : "none" }}>
              <CaseStudiesStage key={caseParam || "all"} initialCaseId={caseParam} caseStudies={caseStudies} copy={channelCopy["case-studies"]} />
            </div>
            <div id="stage-events" style={{ display: activeView === "events" ? "block" : "none" }}>
              <EventsStage events={events} copy={channelCopy.events} />
            </div>
            <div id="stage-news" style={{ display: activeView === "news" ? "block" : "none" }}>
              <NewsStage key={newsParam || "all"} initialNewsId={newsParam} newsItems={news} copy={channelCopy.news} />
            </div>
          </div>
        </div>
      </section>

      <section id="resources-cta" className="mt-2 lg:mt-28">
        <FinalCTA data={closingCta} />
      </section>
    </main>
  );
}

export default function ResourcesHubClient(props: ResourcesHubClientProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white text-slate-500 font-mono text-xs">
          Loading Resources Hub...
        </div>
      }
    >
      <ResourcesHubInner {...props} />
    </Suspense>
  );
}
