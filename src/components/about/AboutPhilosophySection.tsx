"use client";

import Image from "next/image";
import { Calendar, ArrowRight, Mail } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import type { AboutPhilosophyData } from "@/types/about";

export default function AboutPhilosophySection({
  data,
}: {
  data?: AboutPhilosophyData | null;
}) {
  if (!data) return null;

  return (
    <section
      id="philosophy"
      data-nav-title="Our Philosophy"
      data-nav-subtitle="Executive Commitment"
      className="relative w-full bg-[#F0F7FF] border-t-2 border-sky-200/90 overflow-hidden select-none scroll-mt-24 lg:scroll-mt-28"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-transparent via-[#008BF8]/80 via-[#FA0F9C]/80 to-transparent" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[280px] bg-gradient-to-b from-[#008BF8]/[0.1] via-[#FA0F9C]/[0.05] to-transparent blur-3xl -z-10"
      />

      <ScrollReveal once={true} variant="up" className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-11 lg:py-12 text-center">
        <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-black tracking-tight text-slate-900 leading-[1.18] max-w-2xl mx-auto mb-3">
          {data.headline}
        </h2>

        <blockquote className="text-sm sm:text-base lg:text-[16.5px] italic font-medium text-slate-700 leading-relaxed max-w-2xl mx-auto mb-2 font-sans">
          &ldquo;{data.quote}&rdquo;
        </blockquote>

        <div className="flex items-center justify-center gap-2.5 text-xs sm:text-sm text-slate-500 mb-6">
          <div className="relative w-6 h-6 rounded-full overflow-hidden border border-slate-200 shrink-0">
            <Image
              src={data.authorAvatar}
              alt={data.authorName}
              width={24}
              height={24}
              className="object-cover w-full h-full"
            />
          </div>
          <strong className="text-slate-900 font-bold">{data.authorName}</strong>
          <span className="text-slate-300">·</span>
          <span className="text-[#008BF8] font-semibold">{data.authorRole}</span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md mx-auto mb-5 sm:mb-6">
          <a
            href={data.primaryCtaLink}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-2 rounded-full px-6 h-[48px] sm:h-[50px] text-sm sm:text-[15px] font-extrabold text-white whitespace-nowrap cursor-pointer bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_8px_26px_rgba(250,15,156,0.45)] hover:-translate-y-0.5 active:scale-[0.98] transition-all w-full sm:w-auto"
          >
            <Calendar className="h-4 w-4 shrink-0" />
            <span>{data.primaryCtaText}</span>
            <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </a>

          <a
            href={data.secondaryCtaLink}
            className="group inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-[#008BF8]/30 bg-white hover:bg-slate-50 px-5 h-[48px] sm:h-[50px] text-sm sm:text-[15px] font-bold text-[#008BF8] whitespace-nowrap shadow-[0_2px_10px_rgba(0,139,248,0.08)] hover:shadow-[0_4px_16px_rgba(0,139,248,0.18)] hover:-translate-y-0.5 active:scale-[0.98] transition-all w-full sm:w-auto"
          >
            <Mail className="h-4 w-4 text-[#008BF8] shrink-0" />
            <span>{data.secondaryCtaText}</span>
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 text-xs sm:text-[13px] font-medium text-slate-500 pt-3 border-t border-sky-200/80 max-w-sm mx-auto">
          <a
            href={`mailto:${data.email}`}
            className="hover:text-[#008BF8] hover:underline transition-colors"
          >
            {data.email}
          </a>
          <span className="text-slate-300">·</span>
          <a
            href={`tel:${data.phone.replace(/[^+\d]/g, "")}`}
            className="hover:text-[#008BF8] hover:underline transition-colors"
          >
            {data.phone}
          </a>
        </div>
      </ScrollReveal>
    </section>
  );
}
