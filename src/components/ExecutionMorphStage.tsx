"use client";

import { useId } from "react";
import Image from "next/image";
import ExecutionWorkstreamVisual from "@/components/ExecutionWorkstreamVisual";

interface ExecutionMorphStageProps {
  activeStage: 0 | 1 | 2 | 3;
  activeWorkstream?: 0 | 1 | 2;
  onSelectStage?: (stage: 0 | 1 | 2 | 3) => void;
  onSelectWorkstream?: (ws: 0 | 1 | 2) => void;
  stageImages?: string[];
  compact?: boolean;
  className?: string;
}

const STAGES = [
  {
    id: 0 as const,
    num: "01",
    shortLabel: "Soft",
    title: "Your Software",
    src: "/images/how-we-execute/stage-1.jpg",
    alt: "Stage 1: Your Software — enterprise-ready platform with locked cloud route",
    tone: "blue" as const,
  },
  {
    id: 1 as const,
    num: "02",
    shortLabel: "List",
    title: "Cloud Listing",
    src: "/images/how-we-execute/stage-2.jpg",
    alt: "Stage 2: Listed on Cloud Marketplace — dormant listing without co-sell",
    tone: "blue" as const,
  },
  {
    id: 2 as const,
    num: "03",
    shortLabel: "Embed",
    title: "Where SaaSNova Embeds",
    src: "/images/how-we-execute/stage-3.jpg",
    alt: "Stage 3: Where SaaSNova Embeds — operating portals, co-sell, and private offers",
    tone: "grad" as const,
  },
  {
    id: 3 as const,
    num: "04",
    shortLabel: "Rev",
    title: "Predictable Revenue & Claimed MDF",
    src: "/images/how-we-execute/stage-4.jpg",
    alt: "Stage 4: Predictable Revenue and Claimed MDF",
    tone: "blue" as const,
  },
] as const;

export default function ExecutionMorphStage({
  activeStage,
  activeWorkstream = 0,
  onSelectStage,
  onSelectWorkstream,
  stageImages,
  compact = false,
  className = "",
}: ExecutionMorphStageProps) {
  const uid = useId().replace(/:/g, "");
  const current = STAGES[activeStage];

  const studioFeatherMask =
    "radial-gradient(ellipse 52% 50% at 50% 50%, #000000 62%, rgba(0,0,0,0.85) 78%, transparent 96%)";
  const stage3BgMask =
    "radial-gradient(ellipse 52% 50% at 50% 50%, #000000 38%, transparent 90%)";

  const tierClass = (idx: number) => {
    if (idx === activeStage) return "opacity-100 translate-y-0 scale-[1.01]";
    if (idx < activeStage) return "opacity-95 translate-y-0 scale-100";
    return "opacity-0 translate-y-3.5 scale-95 pointer-events-none";
  };

  return (
    <div
      className={`sn-flow-stage relative w-full select-none ${
        compact ? "" : "max-w-[550px] mx-auto"
      } ${className}`}
    >
      <style>{`
        .sn-flow-tier {
          transition:
            opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1),
            transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .sn-flow-reveal {
          transition:
            opacity 0.4s ease,
            transform 0.4s ease;
        }
        .sn-studio-img {
          mix-blend-mode: multiply;
          transition:
            transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
            filter 0.35s ease;
        }
        .sn-s3-sub svg {
          transition:
            transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
            filter 0.3s ease;
        }
        @media (prefers-reduced-motion: no-preference) {
          .sn-step-dot {
            animation: snDotPulse 1.6s ease-in-out infinite;
          }
          .sn-step-dot-1 { animation-delay: 0s; }
          .sn-step-dot-2 { animation-delay: 0.22s; }
          .sn-step-dot-3 { animation-delay: 0.44s; }
        }
        @media (prefers-reduced-motion: reduce) {
          .sn-flow-tier,
          .sn-flow-reveal,
          .sn-studio-img,
          .sn-s3-sub svg {
            transition: none !important;
          }
        }
        @keyframes snDotPulse {
          0%, 100% { opacity: 0.45; transform: scale(0.88); }
          50% { opacity: 1; transform: scale(1.12); }
        }
      `}</style>

      {/* ════════════════════════════════════════════════════════════════
          MOBILE COMPACT PROGRESSIVE FLOW CHART (BOX-FREE)
         ════════════════════════════════════════════════════════════════ */}
      {compact ? (
        <div className="flex flex-col gap-2">
          {/* Progressive 01 ... 02 > 03 > 04 Strip */}
          <div className="grid grid-cols-[1fr_16px_1fr_16px_1fr_16px_1fr] items-center gap-0.5">
            {STAGES.map((stage, idx) => {
              const isCurrent = idx === activeStage;
              const isPast = idx < activeStage;
              const isUnreached = idx > activeStage;

              return (
                <div key={stage.id} className="contents">
                  {idx === 1 && (
                    <span
                      aria-hidden="true"
                      className={`flex items-center justify-center transition-opacity duration-300 ${
                        activeStage >= 1 ? "opacity-100" : "opacity-25"
                      }`}
                    >
                      <svg width="14" height="8" viewBox="0 0 14 8" fill="none">
                        <circle cx="3" cy="4" r="1.4" fill="#008BF8" />
                        <circle cx="7" cy="4" r="1.5" fill="#9B4DFF" />
                        <circle cx="11" cy="4" r="1.7" fill="#FA0F9C" />
                      </svg>
                    </span>
                  )}
                  {idx > 1 && (
                    <span
                      aria-hidden="true"
                      className={`flex items-center justify-center transition-opacity duration-300 ${
                        activeStage >= idx ? "opacity-100" : "opacity-25"
                      }`}
                    >
                      <svg width="10" height="12" viewBox="0 0 10 12" fill="none">
                        <path
                          d="M2.5 2L7.5 6L2.5 10"
                          stroke={idx === 2 ? "#FA0F9C" : "#008BF8"}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectStage?.(stage.id)}
                    aria-pressed={isCurrent}
                    className={`flex items-center justify-center gap-1 rounded-full border-[1.5px] px-1 py-1 text-[10.5px] font-bold transition-all cursor-pointer ${
                      isCurrent
                        ? stage.tone === "grad"
                          ? "bg-white border-[#FA0F9C] text-slate-900 shadow-xs opacity-100"
                          : "bg-white border-[#008BF8] text-slate-900 shadow-xs opacity-100"
                        : isPast
                          ? "bg-sky-50 border-sky-200 text-slate-900 opacity-100"
                          : isUnreached
                            ? "bg-white/90 border-slate-200 text-slate-500 opacity-30 scale-95"
                            : ""
                    }`}
                  >
                    <span
                      className={`flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full font-mono text-[8.5px] font-black ${
                        isCurrent
                          ? stage.tone === "grad"
                            ? "bg-gradient-to-tr from-[#FA0F9C] to-[#008BF8] text-white"
                            : "bg-[#008BF8] text-white"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {stage.num}
                    </span>
                    <span className="truncate">{stage.shortLabel}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Box-Free Active Studio 3D Thumbnail + Floating Pill */}
          <div className="flex items-center justify-center gap-3 px-1.5 py-1">
            <div className="relative h-[76px] w-[86px] shrink-0 flex items-center justify-center">
              <Image
                src={stageImages?.[activeStage] || current.src}
                alt={current.alt}
                fill
                sizes="86px"
                priority
                className="sn-studio-img object-contain scale-[1.16]"
                style={{
                  maskImage: studioFeatherMask,
                  WebkitMaskImage: studioFeatherMask,
                }}
              />
            </div>
            <button
              type="button"
              onClick={() => onSelectStage?.(current.id)}
              className={`inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border-[1.5px] py-1 pl-1.5 pr-3 shadow-[0_8px_20px_rgba(15,23,42,0.08)] cursor-pointer ${
                current.tone === "grad"
                  ? "border-[#FA0F9C]"
                  : "border-[#008BF8]"
              }`}
            >
              <span
                className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-black text-white ${
                  current.tone === "grad"
                    ? "bg-gradient-to-tr from-[#FA0F9C] to-[#008BF8]"
                    : "bg-gradient-to-br from-[#38BDF8] to-[#008BF8]"
                }`}
              >
                {current.num}
              </span>
              <span className="text-xs font-extrabold text-slate-900 truncate max-w-[205px]">
                {current.title}
              </span>
            </button>
          </div>
        </div>
      ) : (
        /* ════════════════════════════════════════════════════════════════
           DESKTOP BOX-FREE STUDIO 3D FLOW CHART (01 ... 02 ⌄ 03 ⌄ 04)
           ════════════════════════════════════════════════════════════════ */
        <div className="flex flex-col items-center w-full">
          {/* ROW 1: [01 Your Software]  • • •  [02 Cloud Listing] */}
          <div className="grid w-full grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)] items-center">
            {/* NODE 01 (Box-Free) */}
            <div
              className={`sn-flow-tier flex flex-col items-center w-full ${tierClass(0)}`}
            >
              <button
                type="button"
                onClick={() => onSelectStage?.(0)}
                className={`inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border-[1.5px] py-1 pl-1.5 pr-3 shadow-[0_8px_20px_rgba(15,23,42,0.08),inset_0_1px_0_#ffffff] cursor-pointer transition-all whitespace-nowrap ${
                  activeStage === 0
                    ? "border-[#008BF8] shadow-[0_10px_24px_rgba(0,139,248,0.22),0_0_0_3px_rgba(0,139,248,0.12)]"
                    : "border-slate-300/90 hover:border-[#008BF8]/60"
                }`}
              >
                <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#38BDF8] to-[#008BF8] font-mono text-[10px] font-black text-white">
                  01
                </span>
                <span className="text-xs font-extrabold text-slate-900">
                  Your Software
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectStage?.(0)}
                aria-label="Focus Stage 01: Your Software"
                className="relative flex h-[152px] w-full items-center justify-center cursor-pointer bg-transparent border-0 p-0"
              >
                <div className="relative h-[152px] w-[172px]">
                  <Image
                    src={stageImages?.[0] || STAGES[0].src}
                    alt={STAGES[0].alt}
                    fill
                    sizes="172px"
                    priority
                    className={`sn-studio-img object-contain ${
                      activeStage === 0
                        ? "scale-[1.16] drop-shadow-[0_12px_22px_rgba(0,139,248,0.16)]"
                        : "scale-[1.12]"
                    }`}
                    style={{
                      maskImage: studioFeatherMask,
                      WebkitMaskImage: studioFeatherMask,
                    }}
                  />
                </div>
              </button>
            </div>

            {/* PROGRESSIVE GRADIENT STEPPING DOTS BETWEEN 1 & 2 (Appears when Stage 02 reveals) */}
            <div
              aria-hidden="true"
              className={`sn-flow-reveal flex items-center justify-center gap-[5px] mt-6 ${
                activeStage >= 1
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 -translate-x-2 pointer-events-none"
              }`}
            >
              <span className="sn-step-dot sn-step-dot-1 h-[5px] w-[5px] rounded-full bg-[#008BF8]" />
              <span className="sn-step-dot sn-step-dot-2 h-[6px] w-[6px] rounded-full bg-[#9B4DFF]" />
              <span className="sn-step-dot sn-step-dot-3 h-[7px] w-[7px] rounded-full bg-[#FA0F9C] shadow-[0_0_8px_rgba(250,15,156,0.45)]" />
            </div>

            {/* NODE 02 (Box-Free · Hidden until Stage 02+) */}
            <div
              className={`sn-flow-tier flex flex-col items-center w-full ${tierClass(1)}`}
            >
              <button
                type="button"
                onClick={() => onSelectStage?.(1)}
                className={`inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border-[1.5px] py-1 pl-1.5 pr-3 shadow-[0_8px_20px_rgba(15,23,42,0.08),inset_0_1px_0_#ffffff] cursor-pointer transition-all whitespace-nowrap ${
                  activeStage === 1
                    ? "border-[#008BF8] shadow-[0_10px_24px_rgba(0,139,248,0.22),0_0_0_3px_rgba(0,139,248,0.12)]"
                    : "border-slate-300/90 hover:border-[#008BF8]/60"
                }`}
              >
                <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#38BDF8] to-[#008BF8] font-mono text-[10px] font-black text-white">
                  02
                </span>
                <span className="text-xs font-extrabold text-slate-900">
                  Cloud Listing
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectStage?.(1)}
                aria-label="Focus Stage 02: Cloud Listing"
                className="relative flex h-[152px] w-full items-center justify-center cursor-pointer bg-transparent border-0 p-0"
              >
                <div className="relative h-[152px] w-[172px]">
                  <Image
                    src={stageImages?.[1] || STAGES[1].src}
                    alt={STAGES[1].alt}
                    fill
                    sizes="172px"
                    className={`sn-studio-img object-contain ${
                      activeStage === 1
                        ? "scale-[1.16] drop-shadow-[0_12px_22px_rgba(0,139,248,0.16)]"
                        : "scale-[1.12]"
                    }`}
                    style={{
                      maskImage: studioFeatherMask,
                      WebkitMaskImage: studioFeatherMask,
                    }}
                  />
                </div>
              </button>
            </div>
          </div>

          {/* CLEAN ARROWHEAD FROM 02 TO 03 (No line, hidden until Stage 03) */}
          <div
            aria-hidden="true"
            className={`sn-flow-reveal flex items-center justify-center w-full h-[22px] -mt-0.5 mb-1 ${
              activeStage >= 2
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-1.5 pointer-events-none"
            }`}
          >
            <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
              <defs>
                <linearGradient
                  id={`${uid}-a23`}
                  gradientUnits="userSpaceOnUse"
                  x1="5"
                  y1="5"
                  x2="19"
                  y2="15"
                >
                  <stop offset="0%" stopColor="#FA0F9C" />
                  <stop offset="100%" stopColor="#008BF8" />
                </linearGradient>
              </defs>
              <path
                d="M 5.5 6 L 12 14.5 L 18.5 6"
                stroke={`url(#${uid}-a23)`}
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* ROW 2: STAGE 03 · 3 STUDIO-3D ISOMETRIC SUB-ITEMS OVER OVERALL BG VISUAL */}
          <div
            className={`sn-flow-tier flex flex-col items-center w-full ${tierClass(2)}`}
          >
            <div className="relative flex flex-col items-center w-full gap-1.5 py-1">
              <button
                type="button"
                onClick={() => onSelectStage?.(2)}
                className={`relative z-10 inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border-[1.5px] py-1 pl-1.5 pr-3 shadow-[0_8px_20px_rgba(15,23,42,0.08),inset_0_1px_0_#ffffff] cursor-pointer transition-all whitespace-nowrap ${
                  activeStage === 2
                    ? "border-[#FA0F9C] shadow-[0_10px_24px_rgba(250,15,156,0.22),0_0_0_3px_rgba(250,15,156,0.12)]"
                    : "border-slate-300/90 hover:border-[#FA0F9C]/60"
                }`}
              >
                <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#FA0F9C] to-[#008BF8] font-mono text-[10px] font-black text-white">
                  03
                </span>
                <span className="text-xs font-extrabold text-slate-900">
                  Where SaaSNova Embeds
                </span>
              </button>

              {/* Softly Blended Overall Stage 3 Studio 3D Background Visual */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-3.5 bottom-2.5 z-0 flex items-center justify-center opacity-[0.09]"
              >
                <div className="relative h-[180px] w-[300px]">
                  <Image
                    src={stageImages?.[2] || STAGES[2].src}
                    alt=""
                    fill
                    sizes="300px"
                    className="object-contain mix-blend-multiply"
                    style={{
                      maskImage: stage3BgMask,
                      WebkitMaskImage: stage3BgMask,
                    }}
                  />
                </div>
              </div>

              {/* 3 Box-Free Isometric True-3D Sub-Item Visuals */}
              <div className="relative z-10 grid w-full grid-cols-3 gap-2 items-end">
                {(
                  [
                    { idx: 0 as const, num: "01", label: "Portals & Paperwork" },
                    { idx: 1 as const, num: "02", label: "Cloud Sales Reps" },
                    { idx: 2 as const, num: "03", label: "Private Offers" },
                  ] as const
                ).map((item) => {
                  const isHot = activeStage === 2 && activeWorkstream === item.idx;
                  return (
                    <button
                      key={item.num}
                      type="button"
                      onClick={() => onSelectWorkstream?.(item.idx)}
                      className={`sn-s3-sub flex flex-col items-center gap-1 bg-transparent border-0 p-0 cursor-pointer ${
                        isHot ? "is-hot" : ""
                      }`}
                    >
                      <ExecutionWorkstreamVisual index={item.idx} active={isHot} />
                      <span
                        className={`inline-flex items-center justify-center gap-1.5 rounded-full border-[1.5px] px-2.5 py-1 text-[11px] font-extrabold whitespace-nowrap transition-all ${
                          isHot
                            ? "bg-white text-slate-900 border-[#008BF8] shadow-[0_10px_20px_rgba(0,139,248,0.22),0_0_0_2.5px_rgba(0,139,248,0.12)]"
                            : "bg-white/95 text-slate-700 border-slate-300/90 shadow-[0_6px_14px_rgba(15,23,42,0.08)]"
                        }`}
                      >
                        <span className="font-mono text-[9.5px] font-black text-[#008BF8]">
                          {item.num}
                        </span>
                        <span>{item.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* CLEAN ARROWHEAD FROM 03 TO 04 (No line, hidden until Stage 04) */}
          <div
            aria-hidden="true"
            className={`sn-flow-reveal flex items-center justify-center w-full h-[22px] mt-1 ${
              activeStage >= 3
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-1.5 pointer-events-none"
            }`}
          >
            <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
              <defs>
                <linearGradient
                  id={`${uid}-a34`}
                  gradientUnits="userSpaceOnUse"
                  x1="5"
                  y1="5"
                  x2="19"
                  y2="15"
                >
                  <stop offset="0%" stopColor="#FA0F9C" />
                  <stop offset="100%" stopColor="#008BF8" />
                </linearGradient>
              </defs>
              <path
                d="M 5.5 6 L 12 14.5 L 18.5 6"
                stroke={`url(#${uid}-a34)`}
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* ROW 3: STAGE 04 · LARGE BOX-FREE STUDIO 3D VISUAL + SINGLE PILL */}
          <div
            className={`sn-flow-tier flex flex-col items-center w-full ${tierClass(3)}`}
          >
            <button
              type="button"
              onClick={() => onSelectStage?.(3)}
              className="flex flex-col items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
            >
              <div className="relative flex h-[186px] w-[260px] items-center justify-center">
                <Image
                  src={stageImages?.[3] || STAGES[3].src}
                  alt={STAGES[3].alt}
                  fill
                  sizes="260px"
                  className={`sn-studio-img object-contain ${
                    activeStage === 3
                      ? "scale-[1.2] drop-shadow-[0_16px_28px_rgba(0,139,248,0.22)]"
                      : "scale-[1.16]"
                  }`}
                  style={{
                    maskImage: studioFeatherMask,
                    WebkitMaskImage: studioFeatherMask,
                  }}
                />
              </div>

              <span
                className={`inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border-[1.5px] py-1 pl-1.5 pr-3.5 shadow-[0_8px_20px_rgba(15,23,42,0.08),inset_0_1px_0_#ffffff] transition-all whitespace-nowrap ${
                  activeStage === 3
                    ? "border-[#008BF8] shadow-[0_10px_24px_rgba(0,139,248,0.22),0_0_0_3px_rgba(0,139,248,0.12)]"
                    : "border-slate-300/90"
                }`}
              >
                <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#38BDF8] to-[#008BF8] font-mono text-[10px] font-black text-white">
                  04
                </span>
                <span className="text-xs font-extrabold text-slate-900">
                  Predictable Revenue &amp; Claimed MDF
                </span>
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
