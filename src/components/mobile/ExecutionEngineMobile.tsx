"use client";

import { useId } from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  Rocket,
  Store,
  TrendingUp,
  Zap,
} from "lucide-react";
import type { HomeExecutionEngineData } from "@/components/ExecutionEngineSection";
import ExecutionWorkstreamVisual from "@/components/ExecutionWorkstreamVisual";

const DEFAULT_STAGE_IMAGES = [
  "/images/how-we-execute/stage-1.jpg",
  "/images/how-we-execute/stage-2.jpg",
  "/images/how-we-execute/stage-3.jpg",
  "/images/how-we-execute/stage-4.jpg",
] as const;

const STUDIO_FEATHER_MASK =
  "radial-gradient(ellipse 52% 50% at 50% 50%, #000000 62%, rgba(0,0,0,0.85) 78%, transparent 96%)";

/**
 * Dedicated mobile & tablet-portrait (< 1024px) Execution Engine:
 * Pure vertical scroll timeline pairing every Studio 3D visual and Stage 03
 * isometric 3D workstream illustration directly with its description card.
 */
export default function ExecutionEngineMobile({
  data,
}: {
  data?: HomeExecutionEngineData | null;
}) {
  const uid = useId().replace(/:/g, "");

  if (!data) return null;

  const img1 = data.stageImages?.[0] || DEFAULT_STAGE_IMAGES[0];
  const img2 = data.stageImages?.[1] || DEFAULT_STAGE_IMAGES[1];
  const img3 = data.stageImages?.[2] || DEFAULT_STAGE_IMAGES[2];
  const img4 = data.stageImages?.[3] || DEFAULT_STAGE_IMAGES[3];

  return (
    <div className="lg:hidden relative mx-auto max-w-2xl w-full">
      <style>{`
        .sn-m-bubble {
          background: linear-gradient(175deg, #ffffff 0%, #fafcff 55%, #edf3fa 100%);
          border: 1px solid rgba(203, 213, 225, 0.9);
          border-top: 2px solid #ffffff;
          border-bottom: 3px solid #cbd5e1;
          box-shadow:
            inset 0 2px 1px rgba(255, 255, 255, 1),
            0 12px 26px -6px rgba(15, 23, 42, 0.12),
            0 18px 36px -10px rgba(0, 139, 248, 0.12);
        }
        .sn-m-grad {
          background: linear-gradient(105deg, #FA0F9C 0%, #008BF8 100%);
          border: 1px solid rgba(255, 255, 255, 0.45);
          border-top: 2px solid rgba(255, 255, 255, 0.75);
          border-bottom: 4px solid #b30073;
          box-shadow:
            inset 0 2px 1.5px rgba(255, 255, 255, 0.55),
            0 20px 44px -10px rgba(250, 15, 156, 0.4),
            0 30px 60px -14px rgba(0, 139, 248, 0.32);
        }
        .sn-m-cassette {
          background: #ffffff;
          border: 1px solid rgba(226, 232, 240, 0.95);
          border-top: 1.5px solid #ffffff;
          border-bottom: 3px solid #cbd5e1;
          box-shadow: 0 6px 16px rgba(15, 23, 42, 0.1);
        }
      `}</style>

      <div className="rounded-[28px] border-[1.5px] border-[#008BF8]/30 bg-[#008BF8]/[0.08] backdrop-blur-md p-4 sm:p-7 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_16px_42px_rgba(0,139,248,0.12)]">
        {/* Editorial Header */}
        <div className="space-y-2.5 pb-6 mb-6 border-b border-sky-200/70">
          <h2 className="text-[1.75rem] sm:text-3xl font-black tracking-tight text-slate-900 leading-[1.12] text-balance">
            {data.headline}
          </h2>
          <p className="text-[14.5px] sm:text-base text-slate-600 leading-relaxed">
            {data.subtitle}
          </p>
          {data.authorName && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-0.5">
              {data.authorAvatar && (
                <div className="relative w-6 h-6 rounded-full overflow-hidden border border-slate-200 shrink-0">
                  <Image
                    src={data.authorAvatar}
                    alt={data.authorName}
                    width={24}
                    height={24}
                    className="object-cover w-full h-full"
                  />
                </div>
              )}
              <strong className="text-slate-900 font-bold">{data.authorName}</strong>
              {data.authorRole && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="text-[#008BF8] font-semibold">{data.authorRole}</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* ═══ STEP 01 · YOUR SOFTWARE ═══ */}
        <div className="space-y-3">
          <div className="flex flex-col items-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/95 border-[1.5px] border-[#008BF8] py-1 pl-1.5 pr-3.5 shadow-[0_8px_20px_rgba(0,139,248,0.16)]">
              <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-gradient-to-br from-[#38BDF8] to-[#008BF8] font-mono text-[10px] font-black text-white">
                01
              </span>
              <span className="text-xs font-extrabold text-slate-900">
                Your Software
              </span>
            </span>

            <div className="relative h-[146px] w-[176px] mt-1">
              <Image
                src={img1}
                alt="Stage 1: Your Software"
                fill
                sizes="176px"
                className="object-contain mix-blend-multiply scale-[1.14]"
                style={{
                  maskImage: STUDIO_FEATHER_MASK,
                  WebkitMaskImage: STUDIO_FEATHER_MASK,
                }}
              />
            </div>
          </div>

          <div className="sn-m-bubble rounded-2xl p-4 sm:p-5">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-[#008BF8]">
                <Rocket className="h-4.5 w-4.5" />
              </div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#008BF8]">
                {data.stage1.eyebrow}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {data.stage1.title}
            </h3>
            <p className="text-[13.5px] sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
              {data.stage1.description}
            </p>
          </div>
        </div>

        {/* Stepping Dots Connector (01 -> 02) */}
        <div
          aria-hidden="true"
          className="flex flex-col items-center justify-center gap-1.5 py-4"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#008BF8]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#9B4DFF]" />
          <span className="h-2 w-2 rounded-full bg-[#FA0F9C] shadow-[0_0_8px_rgba(250,15,156,0.45)]" />
        </div>

        {/* ═══ STEP 02 · CLOUD LISTING ═══ */}
        <div className="space-y-3">
          <div className="flex flex-col items-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/95 border-[1.5px] border-[#008BF8] py-1 pl-1.5 pr-3.5 shadow-[0_8px_20px_rgba(0,139,248,0.16)]">
              <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-gradient-to-br from-[#38BDF8] to-[#008BF8] font-mono text-[10px] font-black text-white">
                02
              </span>
              <span className="text-xs font-extrabold text-slate-900">
                Cloud Listing
              </span>
            </span>

            <div className="relative h-[146px] w-[176px] mt-1">
              <Image
                src={img2}
                alt="Stage 2: Cloud Listing"
                fill
                sizes="176px"
                className="object-contain mix-blend-multiply scale-[1.14]"
                style={{
                  maskImage: STUDIO_FEATHER_MASK,
                  WebkitMaskImage: STUDIO_FEATHER_MASK,
                }}
              />
            </div>
          </div>

          <div className="sn-m-bubble rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-[#008BF8]">
                  <Store className="h-4.5 w-4.5" />
                </div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#008BF8]">
                  {data.stage2.eyebrow}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-pink-50 border border-pink-200 text-[11px] font-bold text-[#FA0F9C]">
                <AlertCircle className="w-3 h-3 shrink-0" />
                {data.stage2.badge}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {data.stage2.title}
            </h3>
            <p className="text-[13.5px] sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
              {data.stage2.description}
            </p>
          </div>
        </div>

        {/* Gradient Arrow Connector (02 -> 03) */}
        <div aria-hidden="true" className="flex justify-center py-4">
          <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
            <defs>
              <linearGradient id={`${uid}-m23`} gradientUnits="userSpaceOnUse" x1="5" y1="5" x2="19" y2="15">
                <stop offset="0%" stopColor="#FA0F9C" />
                <stop offset="100%" stopColor="#008BF8" />
              </linearGradient>
            </defs>
            <path
              d="M 5.5 6 L 12 14.5 L 18.5 6"
              stroke={`url(#${uid}-m23)`}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* ═══ STEP 03 · WHERE SAASNOVA EMBEDS (VERTICAL STACKED 3D CARDS) ═══ */}
        <div className="space-y-3">
          <div className="flex flex-col items-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/95 border-[1.5px] border-[#FA0F9C] py-1 pl-1.5 pr-3.5 shadow-[0_10px_24px_rgba(250,15,156,0.18)]">
              <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-gradient-to-tr from-[#FA0F9C] to-[#008BF8] font-mono text-[10px] font-black text-white">
                03
              </span>
              <span className="text-xs font-extrabold text-slate-900">
                Where SaaSNova Embeds
              </span>
            </span>

            <div className="relative h-[146px] w-[176px] mt-1">
              <Image
                src={img3}
                alt="Stage 3: Where SaaSNova Embeds"
                fill
                sizes="176px"
                className="object-contain mix-blend-multiply scale-[1.14]"
                style={{
                  maskImage: STUDIO_FEATHER_MASK,
                  WebkitMaskImage: STUDIO_FEATHER_MASK,
                }}
              />
            </div>
          </div>

          <div className="sn-m-grad rounded-[26px] p-4 sm:p-5 space-y-3.5">
            {/* Stage 3 Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/25">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[11px] font-mono font-black uppercase tracking-wider text-slate-900 shadow-xs">
                <Zap className="w-3.5 h-3.5 text-[#FA0F9C] fill-[#FA0F9C]" />
                <span>{data.stage3.badge}</span>
              </div>
              <span className="text-[11px] font-mono font-bold text-white/95">
                {data.stage3.tagline}
              </span>
            </div>

            {/* 3 Vertical Workstream Cards (each with full 3D SVG visual + copy) */}
            <div className="space-y-3">
              {data.stage3.workstreams.map((ws, idx) => {
                const isPink = idx % 2 === 0;
                const visualIdx = (idx % 3) as 0 | 1 | 2;
                return (
                  <div
                    key={ws.num}
                    className="sn-m-cassette rounded-2xl overflow-hidden"
                  >
                    {/* Isometric 3D Visual Stage */}
                    <div className="bg-gradient-to-b from-sky-50/60 to-white pt-2 pb-1 px-3 flex items-center justify-center border-b border-slate-100">
                      <ExecutionWorkstreamVisual
                        index={visualIdx}
                        className="w-[164px] h-[126px] block"
                      />
                    </div>

                    {/* Workstream Title & Description */}
                    <div className="p-3.5 sm:p-4 flex items-start gap-3">
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] font-black mt-0.5 ${
                          isPink
                            ? "bg-pink-50 border-pink-200 text-[#FA0F9C]"
                            : "bg-sky-50 border-sky-200 text-[#008BF8]"
                        }`}
                      >
                        {ws.num}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-[15px] font-bold text-slate-900 leading-snug">
                          {ws.title}
                        </h4>
                        {ws.chip && (
                          <span className="inline-block mt-1 text-[11px] font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md shadow-2xs">
                            {ws.chip}
                          </span>
                        )}
                        <p className="text-[13.5px] text-slate-700 font-medium mt-1 leading-relaxed">
                          {ws.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Gradient Arrow Connector (03 -> 04) */}
        <div aria-hidden="true" className="flex justify-center py-4">
          <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
            <defs>
              <linearGradient id={`${uid}-m34`} gradientUnits="userSpaceOnUse" x1="5" y1="5" x2="19" y2="15">
                <stop offset="0%" stopColor="#FA0F9C" />
                <stop offset="100%" stopColor="#008BF8" />
              </linearGradient>
            </defs>
            <path
              d="M 5.5 6 L 12 14.5 L 18.5 6"
              stroke={`url(#${uid}-m34)`}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* ═══ STEP 04 · PREDICTABLE REVENUE & CLAIMED MDF ═══ */}
        <div className="space-y-3">
          <div className="flex flex-col items-center">
            <div className="relative h-[168px] w-[240px]">
              <Image
                src={img4}
                alt="Stage 4: Predictable Revenue and Claimed MDF"
                fill
                sizes="240px"
                className="object-contain mix-blend-multiply scale-[1.16]"
                style={{
                  maskImage: STUDIO_FEATHER_MASK,
                  WebkitMaskImage: STUDIO_FEATHER_MASK,
                }}
              />
            </div>

            <span className="inline-flex items-center gap-2 rounded-full bg-white/95 border-[1.5px] border-[#008BF8] py-1 pl-1.5 pr-3.5 shadow-[0_8px_20px_rgba(0,139,248,0.16)] -mt-1">
              <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-gradient-to-br from-[#38BDF8] to-[#008BF8] font-mono text-[10px] font-black text-white">
                04
              </span>
              <span className="text-xs font-extrabold text-slate-900">
                Predictable Revenue &amp; Claimed MDF
              </span>
            </span>
          </div>

          <div className="sn-m-bubble rounded-2xl p-4 sm:p-5">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-[#008BF8]">
                <TrendingUp className="h-4.5 w-4.5" />
              </div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#008BF8]">
                {data.stage4.eyebrow}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {data.stage4.title}
            </h3>
            <p className="text-[13.5px] sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
              {data.stage4.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3.5">
              {data.stage4.pills.map((pill) => (
                <div
                  key={pill}
                  className="sn-m-cassette flex items-center gap-2 p-2.5 rounded-xl text-xs font-bold text-slate-900"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#008BF8] shrink-0" />
                  <span>{pill}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
