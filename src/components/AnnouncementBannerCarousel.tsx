"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface BannerSlideItem {
  id: string;
  badge: string;
  text: string;
  linkText: string;
  linkUrl: string;
  openInNewTab?: boolean;
}

interface AnnouncementBannerCarouselProps {
  items: BannerSlideItem[];
  interactiveLinks?: boolean;
  intervalMs?: number;
}

export default function AnnouncementBannerCarousel({
  items,
  interactiveLinks = true,
  intervalMs = 5000,
}: AnnouncementBannerCarouselProps) {
  const count = items.length;
  const [slideIdx, setSlideIdx] = useState(0);
  const [withTransition, setWithTransition] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const dragStartXRef = useRef<number | null>(null);

  const slides = count > 1 ? [...items, items[0]] : items;
  const maxIdx = count > 1 ? count : 0;
  const clampedIdx = Math.min(slideIdx, maxIdx);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setWithTransition(true);
    setSlideIdx((prev) => {
      if (prev >= count) return 1;
      return prev + 1;
    });
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setSlideIdx((prev) => {
      if (prev <= 0) {
        setWithTransition(false);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setWithTransition(true);
            setSlideIdx(count - 1);
          });
        });
        return count;
      }
      setWithTransition(true);
      return prev - 1;
    });
  }, [count]);

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = setInterval(goNext, intervalMs);
    return () => clearInterval(timer);
  }, [count, isPaused, intervalMs, goNext]);

  const handleTransitionEnd = () => {
    if (count > 1 && slideIdx >= count) {
      setWithTransition(false);
      setSlideIdx(0);
    }
  };

  if (count === 0) return null;

  return (
    <div
      className="relative w-full overflow-hidden select-none bg-white/95"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        dragStartXRef.current = null;
      }}
      onPointerDown={(e) => {
        if (count > 1) dragStartXRef.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (count <= 1 || dragStartXRef.current === null) return;
        const delta = e.clientX - dragStartXRef.current;
        dragStartXRef.current = null;
        if (delta < -40) goNext();
        else if (delta > 40) goPrev();
      }}
    >
      <div
        onTransitionEnd={handleTransitionEnd}
        className="flex w-full"
        style={{
          transform: `translate3d(-${clampedIdx * 100}%, 0, 0)`,
          transition: withTransition
            ? "transform 650ms cubic-bezier(0.23, 1, 0.32, 1)"
            : "none",
          willChange: "transform",
        }}
      >
        {slides.map((item, idx) => (
          <div
            key={`${item.id}-${idx}`}
            aria-hidden={count > 1 && idx === count}
            className="w-full shrink-0 py-2 sm:py-2.5 px-3 sm:px-6"
          >
            <div className="mx-auto max-w-7xl flex items-center justify-center gap-2 sm:gap-3 text-xs">
              {item.badge && (
                <span className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-md text-[10px] sm:text-[10.5px] font-extrabold tracking-wider uppercase shadow-2xs shrink-0 text-sky-700 bg-white border border-slate-200/90">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8]" />
                  {item.badge}
                </span>
              )}

              <span className="font-semibold truncate text-[11.5px] sm:text-[13px] text-slate-800">
                {item.text}
              </span>

              {item.linkUrl &&
                (interactiveLinks ? (
                  <Link
                    href={item.linkUrl}
                    tabIndex={count > 1 && idx === count ? -1 : undefined}
                    target={item.openInNewTab ? "_blank" : undefined}
                    rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-full bg-[#008BF8] hover:bg-[#0077D6] !text-white text-[10.5px] sm:text-[11px] font-bold shadow-[0_2px_8px_rgba(0,139,248,0.22)] hover:shadow-[0_4px_12px_rgba(0,139,248,0.32)] hover:-translate-y-0.5 transition-all cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <span>{item.linkText || "View"}</span>
                    <ArrowRight className="w-3 h-3 shrink-0" />
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#008BF8] !text-white text-[11px] font-bold shadow-[0_2px_8px_rgba(0,139,248,0.22)] shrink-0 whitespace-nowrap">
                    <span>{item.linkText || "View"}</span>
                    <ArrowRight className="w-3 h-3 shrink-0" />
                  </span>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
