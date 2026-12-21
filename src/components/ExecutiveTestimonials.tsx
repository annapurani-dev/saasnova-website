"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useCallback } from "react";

export interface TestimonialItem {
  id?: string;
  name: string;
  role: string;
  initials: string;
  quote: string;
}

export interface BrandStory {
  id: string;
  company: string;
  shortName: string;
  logoSrc: string;
  testimonials: TestimonialItem[];
}

export default function ExecutiveTestimonials({
  stories = [],
  heading = "What Our Clients Say",
  subheading = "Trusted by leading ISVs and enterprises worldwide.",
  compact,
}: {
  stories?: BrandStory[];
  heading?: string;
  subheading?: string;
  compact?: boolean;
} = {}) {
  const storiesList = stories;
  const isShortContent =
    compact ||
    storiesList.every((s) => s.testimonials.every((t) => (t.quote || "").length < 180));
  const [activeIndex, setActiveIndex] = useState(0);
  const [subIndexMap, setSubIndexMap] = useState<Record<string, number>>({});
  const [isFading, setIsFading] = useState(false);
  const isHoveredRef = useRef(false);

  const total = storiesList.length;

  // Switch to a company by index with a smooth crossfade
  const switchCompany = useCallback(
    (targetIndex: number, targetSubIndex = 0) => {
      if (targetIndex === activeIndex) return;
      setIsFading(true);
      setTimeout(() => {
        setActiveIndex(targetIndex);
        setSubIndexMap((prev) => ({
          ...prev,
          [storiesList[targetIndex].id]: targetSubIndex,
        }));
        setIsFading(false);
      }, 180);
    },
    [activeIndex, storiesList]
  );

  // Switch to a specific quote of the current company
  const switchSubQuote = useCallback(
    (subIndex: number) => {
      const currentStory = storiesList[activeIndex < total ? activeIndex : 0];
      if (!currentStory) return;
      setIsFading(true);
      setTimeout(() => {
        setSubIndexMap((prev) => ({
          ...prev,
          [currentStory.id]: subIndex,
        }));
        setIsFading(false);
      }, 150);
    },
    [activeIndex, storiesList, total]
  );

  // Next company in loop
  const goToNextCompany = useCallback(() => {
    if (total === 0) return;
    const nextIdx = (activeIndex + 1) % total;
    switchCompany(nextIdx, 0);
  }, [activeIndex, total, switchCompany]);

  // Keep activeIndex within bounds if stories array changes length dynamically
  useEffect(() => {
    if (activeIndex >= total) {
      setActiveIndex(0);
    }
  }, [activeIndex, total]);

  // Automated Scrolling:
  // Cycles through all internal testimonials of the current company first, then moves to the next company.
  const advanceToNext = useCallback(() => {
    if (total === 0) return;
    const safeIdx = activeIndex < total ? activeIndex : 0;
    const currentStory = storiesList[safeIdx];
    if (!currentStory) return;

    const subCount = currentStory.testimonials.length;
    const currentSub = subIndexMap[currentStory.id] || 0;

    if (currentSub < subCount - 1) {
      // Step to next internal quote of same company
      switchSubQuote(currentSub + 1);
    } else {
      // Finished all quotes for this company, move to next company
      const nextCompanyIdx = (safeIdx + 1) % total;
      switchCompany(nextCompanyIdx, 0);
    }
  }, [activeIndex, total, storiesList, subIndexMap, switchSubQuote, switchCompany]);

  // Comfortable auto-rotation interval (pauses on hover)
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isHoveredRef.current) {
        advanceToNext();
      }
    }, 6500);
    return () => clearInterval(timer);
  }, [advanceToNext]);

  const safeActiveIndex = activeIndex < total ? activeIndex : 0;
  const activeStory = storiesList[safeActiveIndex] || storiesList[0];
  const activeSubIndex = activeStory ? subIndexMap[activeStory.id] || 0 : 0;
  const currentTestimonial =
    activeStory?.testimonials?.[activeSubIndex] ||
    activeStory?.testimonials?.[0] || {
      name: "",
      role: "",
      initials: "",
      quote: "",
    };

  // Centered visible slots (tapered perspective fitting cleanly on-screen with zero horizontal scroll)
  const slotOffsets =
    total === 1
      ? [0]
      : total <= 4
      ? [-1, 0, 1]
      : [-3, -2, -1, 0, 1, 2, 3];

  const visibleSlots = slotOffsets.map((offset) => {
    const storyIdx = (safeActiveIndex + offset + total * 10) % total;
    return {
      offset,
      storyIdx,
      story: storiesList[storyIdx],
      isCenter: offset === 0,
    };
  });

  if (!activeStory) return null;

  return (
    <div
      className="relative max-w-7xl mx-auto w-full select-none space-y-6 sm:space-y-7 overflow-x-hidden"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
    >
      {/* ─── 1. SECTION HEADER ─── */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight text-slate-900 leading-[1.12]">
          {heading}
        </h2>
        <p className="text-base sm:text-lg text-slate-500 font-medium">
          {subheading}
        </p>
      </div>

      {/* ─── 2. LOGO SELECTOR TRACK (Zero Horizontal Scroll, Zero Background Boxes, High-Visibility Sizing) ─── */}
      <div className="relative w-full flex items-center justify-center overflow-hidden">
        {/* Centered Static Logo Row - No Horizontal Scroll */}
        <div className="flex items-center justify-center gap-3 sm:gap-6 lg:gap-8 px-4 py-3 overflow-hidden w-full max-w-5xl">
          {visibleSlots.map(({ offset, storyIdx, story, isCenter }) => {
            if (!story) return null;
            const absOffset = Math.abs(offset);

            return (
              <button
                key={`slot-${offset}-${story.id}-${storyIdx}`}
                type="button"
                onClick={() => switchCompany(storyIdx, 0)}
                aria-label={`View testimonial from ${story.company}`}
                aria-pressed={isCenter}
                className={`group relative shrink-0 transition-all duration-300 ease-out cursor-pointer flex flex-col items-center justify-center bg-transparent border-0 p-0 ${
                  isCenter
                    ? "w-[180px] sm:w-[220px] lg:w-[250px] h-[64px] sm:h-[76px] scale-110 z-20 opacity-100"
                    : absOffset === 1
                    ? "w-[130px] sm:w-[160px] lg:w-[180px] h-[52px] sm:h-[60px] opacity-65 hover:opacity-100 scale-95"
                    : absOffset === 2
                    ? "hidden sm:flex w-[110px] md:w-[140px] h-[46px] md:h-[52px] opacity-45 hover:opacity-90 scale-90"
                    : "hidden lg:flex w-[95px] xl:w-[120px] h-[40px] xl:h-[46px] opacity-35 hover:opacity-80 scale-80"
                }`}
              >
                {/* Brand Logo Container (Direct Logo, High-Visibility Sizing, Zero Background / Square / Pill) */}
                <div className="flex items-center justify-center w-full h-full">
                  <Image
                    src={story.logoSrc}
                    alt={story.company}
                    width={200}
                    height={60}
                    style={{ width: "auto", height: "auto" }}
                    className={`${
                      isCenter
                        ? "max-h-12 sm:max-h-14 lg:max-h-16 max-w-[170px] sm:max-w-[210px] drop-shadow-sm filter-none opacity-100"
                        : absOffset === 1
                        ? "max-h-9 sm:max-h-10 lg:max-h-11 max-w-[120px] sm:max-w-[150px] grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all"
                        : absOffset === 2
                        ? "max-h-7 sm:max-h-8 md:max-h-9 max-w-[100px] sm:max-w-[125px] grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all"
                        : "max-h-6 sm:max-h-7 max-w-[85px] sm:max-w-[105px] grayscale opacity-30 hover:grayscale-0 hover:opacity-100 transition-all"
                    } w-auto object-contain`}
                  />
                </div>

                {/* Subtle Active Accent Pip under Center Logo */}
                {isCenter && (
                  <span className="absolute -bottom-1.5 w-8 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_10px_#008BF8] animate-pulse" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── 3. SPEECH-BUBBLE TESTIMONIAL CARD (Pointing Up to Active Center Logo) ─── */}
      <div
        className={`relative rounded-3xl bg-gradient-to-br from-[#E8F4FD] via-[#F0F7FE] to-[#DDF0FD] border-2 border-[#BAE6FD] shadow-[0_24px_70px_-15px_rgba(0,139,248,0.22),0_4px_20px_rgba(0,139,248,0.08)] flex flex-col justify-between text-center mt-3 sm:mt-4 transition-all duration-300 ${
          isShortContent
            ? "p-5 sm:p-7 lg:p-8 min-h-[200px] sm:h-[220px] lg:h-[210px]"
            : "p-6 sm:p-9 lg:p-11 h-[470px] sm:h-[430px] lg:h-[400px]"
        }`}
      >
        
        {/* Upward Speech-Bubble Notch / Beak (Directly pointing to active center logo, unclipped) */}
        <div
          aria-hidden="true"
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 rotate-45 bg-[#EAF5FE] border-t-2 border-l-2 border-[#BAE6FD] z-30 shadow-[-2px_-2px_4px_rgba(0,139,248,0.06)]"
        />

        {/* Clipped background layers: ambient glows + watermark */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
          {/* Ambient Corner Glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-gradient-to-br from-[#008BF8]/25 via-sky-400/20 to-transparent blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -right-28 w-96 h-96 rounded-full bg-gradient-to-bl from-[#FA0F9C]/18 via-purple-300/12 to-transparent blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-[#008BF8]/15 blur-3xl"
          />

          {/* Brand Watermark in Bottom-Right Corner (Fully visible and unobstructed) */}
          {activeStory?.logoSrc && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute right-4 sm:right-8 lg:right-10 bottom-3 sm:bottom-4 lg:bottom-5 select-none z-0 flex items-end justify-end transition-opacity duration-300 ${
                isShortContent
                  ? "w-[110px] sm:w-[140px] lg:w-[160px] h-[40px] sm:h-[50px] lg:h-[55px]"
                  : "w-[140px] sm:w-[180px] lg:w-[220px] h-[60px] sm:h-[75px] lg:h-[85px]"
              } ${isFading ? "opacity-0" : "opacity-20 sm:opacity-25"}`}
            >
              <Image
                src={activeStory.logoSrc}
                alt=""
                width={220}
                height={85}
                className="w-auto h-auto max-w-full max-h-full object-contain filter drop-shadow-sm"
              />
            </div>
          )}
        </div>

        {/* Main Testimonial Statement & Author Container */}
        <div
          className={`relative z-10 flex-1 flex flex-col justify-between transition-opacity duration-200 ease-out ${
            isFading ? "opacity-0" : "opacity-100"
          }`}
        >
          {/* Quote Statement Viewport with Fixed/Stable Viewport to Eliminate Height Jitter */}
          <div className={`flex-1 flex items-center justify-center my-auto px-2 overflow-y-auto no-scrollbar ${isShortContent ? "py-1.5 sm:py-2.5" : ""}`}>
            <blockquote className="max-w-4xl mx-auto w-full">
              <p
                className={`font-normal text-slate-900 leading-[1.5] tracking-tight font-serif ${
                  isShortContent
                    ? "text-base sm:text-lg lg:text-[19px]"
                    : "text-base sm:text-lg lg:text-[21px]"
                }`}
              >
                &ldquo;{currentTestimonial.quote}&rdquo;
              </p>
            </blockquote>
          </div>

          {/* ─── Bottom Bar: Speaker Attribution (Left) + Watermark Clearance (Right) ─── */}
          <div
            className={`shrink-0 border-t border-sky-200/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full ${
              isShortContent
                ? "pt-2.5 sm:pt-3 min-h-[50px] sm:min-h-[46px]"
                : "pt-3 sm:pt-4 min-h-[68px] sm:min-h-[60px]"
            }`}
          >
            {/* Left: Speaker Identity & Quote Switcher (Completely separate from watermark) */}
            <div className="flex items-center gap-3 text-left max-w-full sm:max-w-[65%]">
              {/* Speaker Avatar / Initials Pill */}
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-[#008BF8] to-[#FA0F9C] p-[2px] shadow-sm shrink-0">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-xs sm:text-sm text-[#008BF8]">
                  {currentTestimonial.initials || currentTestimonial.name.slice(0, 2).toUpperCase()}
                </div>
              </div>

              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight leading-snug">
                  {currentTestimonial.name}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium leading-tight">
                  {currentTestimonial.role}
                </p>

                {/* Internal Quote Pagination Dots (...) as drawn in the sketch */}
                <div className="h-4 flex items-center gap-1.5 pt-1">
                  {activeStory.testimonials.length > 1 ? (
                    activeStory.testimonials.map((t, idx) => {
                      const isSubActive = idx === activeSubIndex;
                      return (
                        <button
                          key={`dot-${t.name}`}
                          type="button"
                          onClick={() => switchSubQuote(idx)}
                          aria-label={`View quote by ${t.name}`}
                          className={`transition-all duration-300 rounded-full cursor-pointer ${
                            isSubActive
                              ? "w-6 h-2 bg-[#008BF8] shadow-[0_0_8px_#008BF8]"
                              : "w-2 h-2 bg-slate-300 hover:bg-slate-400"
                          }`}
                        />
                      );
                    })
                  ) : (
                    <div className="flex items-center gap-1 opacity-50">
                      <span className="w-2 h-2 rounded-full bg-[#008BF8]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8]/60" />
                      <span className="w-1 h-1 rounded-full bg-[#008BF8]/30" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Dedicated Empty Buffer to Ensure Watermark is Never Obscured */}
            <div className="hidden sm:block w-[150px] lg:w-[220px] h-8 shrink-0 pointer-events-none" aria-hidden="true" />
          </div>
        </div>

      </div>
    </div>
  );
}
