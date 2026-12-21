"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar } from "lucide-react";
import Studio3DVisual from "@/components/Studio3DVisual";

const STOREFRONT_FLOW_NODES = [
  {
    num: "01",
    label: "Catalog Hub",
    src: "/images/solutions/sf-1.jpg",
    alt: "Branded Storefront Catalog Hub",
    isGrad: false,
  },
  {
    num: "02",
    label: "60s CPPO",
    src: "/images/solutions/sf-2.jpg",
    alt: "60-Second CPPO Webhook Engine",
    isGrad: true,
  },
  {
    num: "03",
    label: "EDP Close",
    src: "/images/how-we-execute/stage-4.jpg",
    alt: "EDP Drawdown & Co-Sell",
    isGrad: false,
  },
] as const;

export interface HomeStorefrontData {
  headline: string;
  description: string;
  bulletins: { num: string; title: string; description: string }[];
  quoteLogo: string;
  quoteText: string;
  quoteAuthor: string;
  quoteRole: string;
  quoteInitials: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
}

export default function StorefrontSection({
  data,
}: {
  data?: HomeStorefrontData | null;
}) {
  if (!data) return null;

  return (
    <div className="relative mx-auto max-w-7xl w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[420px] bg-gradient-to-b from-[#008BF8]/[0.06] via-[#FA0F9C]/[0.04] to-transparent blur-3xl -z-10"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start lg:items-center">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-slate-900 leading-[1.14]">
            {data.headline}
          </h2>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
            {data.description}
          </p>

          <div className="space-y-4 pt-1">
            {data.bulletins.map((b, idx) => {
              const isPink = idx % 2 === 1;
              return (
                <div
                  key={b.num}
                  className="card-3d p-5 sm:p-6 rounded-2xl flex items-start gap-4.5 cursor-default"
                >
                  <span
                    className={`px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold shrink-0 mt-0.5 shadow-2xs border ${
                      isPink
                        ? "bg-pink-50 text-[#FA0F9C] border-pink-200/90"
                        : "bg-sky-50 text-[#008BF8] border-sky-200/90"
                    }`}
                  >
                    {b.num}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-bold text-base sm:text-lg text-slate-900 leading-snug">
                      {b.title}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed mt-0.5">
                      {b.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          {/* Box-Free Studio-3D 3-Step Storefront Architecture Strip */}
          <div className="flex items-center justify-between gap-1 px-1 py-1">
            {STOREFRONT_FLOW_NODES.map((node, idx) => (
              <div key={node.num} className="contents">
                <div className="flex flex-col items-center text-center gap-1.5 min-w-0 flex-1">
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-full bg-white/95 pl-1 pr-2.5 py-0.5 border shadow-[0_6px_16px_rgba(0,139,248,0.12)] ${
                      node.isGrad ? "border-[#FA0F9C]" : "border-[#008BF8]"
                    }`}
                  >
                    <span
                      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-black text-white ${
                        node.isGrad
                          ? "bg-gradient-to-tr from-[#FA0F9C] to-[#008BF8]"
                          : "bg-gradient-to-br from-[#38BDF8] to-[#008BF8]"
                      }`}
                    >
                      {node.num}
                    </span>
                    <span className="text-[11px] font-extrabold text-slate-900 whitespace-nowrap">
                      {node.label}
                    </span>
                  </div>
                  <Studio3DVisual
                    src={node.src}
                    alt={node.alt}
                    sizes="(max-width: 640px) 96px, 128px"
                    className="w-24 h-20 sm:w-28 sm:h-24 lg:w-32 lg:h-28"
                  />
                </div>
                {idx < STOREFRONT_FLOW_NODES.length - 1 && (
                  <div
                    className="flex items-center gap-1 shrink-0 pt-5"
                    aria-hidden="true"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9B4DFF]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FA0F9C]" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="card-3d relative rounded-3xl p-7 sm:p-8 space-y-5 overflow-hidden cursor-default">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#008BF8] via-[#FA0F9C] to-transparent" />

            <div
              className="absolute -top-3 -right-2 pointer-events-none select-none text-slate-900/[0.05] w-28 h-28 sm:w-32 sm:h-32"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>
            </div>

            <div className="relative z-10 flex items-center justify-between pb-0.5">
              <Image
                src={data.quoteLogo}
                alt="Partner"
                width={60}
                height={36}
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </div>

            <blockquote className="relative z-10 text-sm sm:text-base text-slate-700 leading-relaxed italic font-sans">
              &ldquo;{data.quoteText}&rdquo;
            </blockquote>

            <div className="relative z-10 pt-4 flex items-center gap-3.5 border-t border-slate-200/70">
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#008BF8] to-[#FA0F9C] text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
                {data.quoteInitials}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                  {data.quoteAuthor}
                </div>
                <div className="text-xs sm:text-sm text-slate-500 font-medium leading-snug mt-0.5">
                  {data.quoteRole}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch gap-3">
            <Link
              href={data.primaryCtaLink}
              className="group inline-flex items-center justify-center gap-2.5 rounded-full px-5 h-[50px] sm:h-[52px] text-sm sm:text-[15px] font-extrabold text-white whitespace-nowrap cursor-pointer bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_8px_26px_rgba(250,15,156,0.45)] hover:-translate-y-0.5 active:scale-[0.98] transition-all flex-1 text-center"
            >
              <span>{data.primaryCtaText}</span>
              <ArrowRight className="h-4.5 w-4.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <Link
              href={data.secondaryCtaLink}
              target={data.secondaryCtaLink.startsWith("http") ? "_blank" : undefined}
              rel={
                data.secondaryCtaLink.startsWith("http") ? "noopener noreferrer" : undefined
              }
              className="group inline-flex items-center justify-center gap-2.5 rounded-full border-[1.5px] border-[#008BF8]/30 bg-[#008BF8]/[0.08] hover:bg-[#008BF8]/[0.14] hover:border-[#008BF8]/55 px-5 h-[50px] sm:h-[52px] text-sm sm:text-[15px] font-bold text-[#008BF8] whitespace-nowrap shadow-[0_2px_12px_rgba(0,139,248,0.08)] hover:shadow-[0_4px_18px_rgba(0,139,248,0.18)] hover:-translate-y-0.5 active:scale-[0.98] transition-all flex-1 text-center"
            >
              <Calendar className="h-4.5 w-4.5 text-[#008BF8] shrink-0" />
              <span>{data.secondaryCtaText}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
