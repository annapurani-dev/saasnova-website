"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Rocket,
  Store,
  CheckCircle2,
  TrendingUp,
  AlertCircle,
  Zap,
} from "lucide-react";
import ExecutionMorphStage from "@/components/ExecutionMorphStage";

export interface HomeExecutionEngineData {
  headline: string;
  subtitle: string;
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  stageImages?: string[];
  stage1: { eyebrow: string; title: string; description: string };
  stage2: { eyebrow: string; badge: string; title: string; description: string };
  stage3: {
    badge: string;
    tagline: string;
    workstreams: { num: string; title: string; chip: string; description: string }[];
  };
  stage4: {
    eyebrow: string;
    title: string;
    description: string;
    pills: string[];
  };
}

export default function ExecutionEngineSection({
  data,
}: {
  data?: HomeExecutionEngineData | null;
}) {
  const stageRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);
  const workstreamRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const manualLockUntilRef = useRef<number>(0);
  const [activeStage, setActiveStage] = useState<0 | 1 | 2 | 3>(0);
  const [activeWorkstream, setActiveWorkstream] = useState<0 | 1 | 2>(0);

  const handleSelectStage = (stage: 0 | 1 | 2 | 3) => {
    manualLockUntilRef.current = Date.now() + 900;
    setActiveStage(stage);
    const el = stageRefs.current[stage];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleSelectWorkstream = (wsIdx: 0 | 1 | 2) => {
    manualLockUntilRef.current = Date.now() + 900;
    setActiveStage(2);
    setActiveWorkstream(wsIdx);
    const el = workstreamRefs.current[wsIdx] || stageRefs.current[2];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  useEffect(() => {
    let rafId = 0;
    const syncScroll = () => {
      rafId = 0;
      if (Date.now() < manualLockUntilRef.current) return;

      const s2 = stageRefs.current[1]?.getBoundingClientRect();
      const s3 = stageRefs.current[2]?.getBoundingClientRect();
      const s4 = stageRefs.current[3]?.getBoundingClientRect();
      if (!s2 || !s3 || !s4) return;

      const vh = window.innerHeight;
      const focusY = vh * 0.48;

      let nextStage: 0 | 1 | 2 | 3 = 0;
      if (s4.top <= vh * 0.66) {
        nextStage = 3;
      } else if (s3.top <= vh * 0.46) {
        nextStage = 2;
      } else if (s2.top <= vh * 0.54) {
        nextStage = 1;
      }

      setActiveStage((prev) => (prev === nextStage ? prev : nextStage));

      if (nextStage === 2) {
        let bestIdx: 0 | 1 | 2 = 0;
        let bestDist = Infinity;
        workstreamRefs.current.forEach((el, idx) => {
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const dist = Math.abs(rect.top + rect.height * 0.5 - focusY);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = idx as 0 | 1 | 2;
          }
        });
        setActiveWorkstream((prev) => (prev === bestIdx ? prev : bestIdx));
      }
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(syncScroll);
      }
    };

    syncScroll();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
    };
  }, [data]);

  if (!data) return null;
  return (
    <div className="hidden lg:block relative mx-auto max-w-7xl w-full">
      {/* ── Scoped Keyframes & 3D Tactile Elevation System ── */}
      <style>{`
        @keyframes glitterSweep {
          0% { transform: translateX(-150%) skewX(-20deg); }
          30%, 100% { transform: translateX(260%) skewX(-20deg); }
        }
        @keyframes sparkleTwinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.7) rotate(0deg); }
          50% { opacity: 0.95; transform: scale(1.15) rotate(90deg); filter: drop-shadow(0 0 6px rgba(255,255,255,0.95)); }
        }
        @keyframes sparkleTwinkleAlt {
          0%, 100% { opacity: 0.95; transform: scale(1.1) rotate(45deg); filter: drop-shadow(0 0 6px rgba(255,255,255,0.95)); }
          50% { opacity: 0.2; transform: scale(0.65) rotate(135deg); }
        }

        /* ── 3D Physical Extruded Message Bubble ── */
        .bubble-3d-card {
          background: linear-gradient(175deg, #ffffff 0%, #fafcff 55%, #edf3fa 100%);
          border: 1px solid rgba(203, 213, 225, 0.9);
          border-top: 2px solid #ffffff;
          border-bottom: 3.5px solid #cbd5e1;
          box-shadow:
            inset 0 2px 1px rgba(255, 255, 255, 1),
            0 1px 0 #e2e8f0,
            0 2px 0 #d4dde9,
            0 3px 0 #c4d0e0,
            0 14px 28px -4px rgba(15, 23, 42, 0.12),
            0 22px 45px -8px rgba(0, 139, 248, 0.12);
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease;
        }
        .bubble-3d-card:hover {
          transform: translateY(-5px);
          border-bottom-color: #94a3b8;
          box-shadow:
            inset 0 2px 1px rgba(255, 255, 255, 1),
            0 2px 0 #d4dde9,
            0 4px 0 #b1c0d5,
            0 20px 40px -6px rgba(15, 23, 42, 0.18),
            0 32px 64px -10px rgba(0, 139, 248, 0.18);
        }

        /* ── 3D Physical Extruded Gradient Block ── */
        .gradient-3d-card {
          background: linear-gradient(100deg, #FA0F9C 0%, #008BF8 100%);
          border: 1px solid rgba(255, 255, 255, 0.4);
          border-top: 2px solid rgba(255, 255, 255, 0.75);
          border-bottom: 4px solid #b30073;
          box-shadow:
            inset 0 2px 1.5px rgba(255, 255, 255, 0.6),
            0 2px 0 #990060,
            0 4px 0 #730048,
            0 22px 50px -8px rgba(250, 15, 156, 0.45),
            0 38px 75px -12px rgba(0, 139, 248, 0.35);
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .gradient-3d-card:hover {
          transform: translateY(-5px);
          box-shadow:
            inset 0 2px 1.5px rgba(255, 255, 255, 0.7),
            0 3px 0 #990060,
            0 6px 0 #730048,
            0 28px 60px -8px rgba(250, 15, 156, 0.52),
            0 46px 88px -12px rgba(0, 139, 248, 0.42);
        }

        /* ── 3D Tactile Cassettes inside Gradient Block ── */
        .cassette-3d {
          background: #ffffff;
          border: 1px solid rgba(226, 232, 240, 0.95);
          border-top: 1.5px solid #ffffff;
          border-bottom: 3px solid #cbd5e1;
          box-shadow:
            inset 0 1.5px 0 rgba(255, 255, 255, 1),
            0 4px 12px rgba(0, 0, 0, 0.08);
          transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease;
        }
        .cassette-3d:hover {
          transform: translateY(-3px);
          border-bottom-color: #94a3b8;
          box-shadow:
            inset 0 1.5px 0 rgba(255, 255, 255, 1),
            0 8px 22px rgba(0, 0, 0, 0.14);
        }

        /* ── 3D Pedestal Nodes ── */
        .node-3d {
          background: #ffffff;
          border: 2px solid #7dd3fc;
          border-top: 2px solid #ffffff;
          border-bottom: 3.5px solid #38bdf8;
          box-shadow:
            inset 0 2px 1px rgba(255, 255, 255, 1),
            0 4px 14px rgba(0, 139, 248, 0.22);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .node-3d:hover {
          transform: translateY(-2px) scale(1.06);
          box-shadow:
            inset 0 2px 1px rgba(255, 255, 255, 1),
            0 8px 22px rgba(0, 139, 248, 0.32);
        }

        .node-3d-beacon {
          background: linear-gradient(100deg, #FA0F9C 0%, #008BF8 100%);
          border: 1.5px solid rgba(255, 255, 255, 0.5);
          border-top: 2px solid rgba(255, 255, 255, 0.85);
          border-bottom: 3.5px solid #b30073;
          box-shadow:
            inset 0 2px 1px rgba(255, 255, 255, 0.7),
            0 6px 20px rgba(250, 15, 156, 0.5);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .node-3d-beacon:hover {
          transform: translateY(-2px) scale(1.06);
          box-shadow:
            inset 0 2px 1px rgba(255, 255, 255, 0.85),
            0 10px 28px rgba(250, 15, 156, 0.62);
        }

        /* Explicit sticky positioning so stage visualization travels smoothly along scroll */
        @media (min-width: 1024px) {
          .sn-exec-sticky-col {
            position: sticky;
            top: 5.5rem;
            align-self: start;
          }
        }
        @media (max-width: 1023px) {
          .sn-exec-sticky-mobile {
            position: sticky;
            top: 62px;
          }
        }
      `}</style>

      {/* ═══ 2-PANEL ARCHITECTURAL CONTAINER (SECONDARY BUTTON BLUE TINT) ═══ */}
      <div className="rounded-[32px] border-[1.5px] border-[#008BF8]/30 bg-[#008BF8]/[0.08] backdrop-blur-md p-6 sm:p-10 lg:p-12 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_16px_50px_rgba(0,139,248,0.12),0_2px_6px_rgba(15,23,42,0.02)]">

        {/* ── FULL-WIDTH EDITORIAL HEADER BAR ── */}
        <div className="max-w-3xl space-y-3 text-left pb-8 sm:pb-10 mb-8 sm:mb-10 border-b border-sky-200/70">
          <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-black tracking-tight text-slate-900 leading-[1.12]">
            {data.headline}
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
            {data.subtitle}
          </p>
          {data.authorName && (
            <div className="flex flex-wrap items-center gap-2.5 text-sm text-slate-500 pt-1">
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

        {/* ── 50/50 STICKY PIPELINE + 3D STAGE VISUAL (LEFT) + 4-STAGE SCROLL RAIL (RIGHT) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* LEFT COLUMN: COMBINED PIPELINE + 3D STAGE VISUALIZATION */}
          <div className="hidden lg:flex lg:col-span-6 sn-exec-sticky-col items-center justify-center py-2">
            <ExecutionMorphStage
              activeStage={activeStage}
              activeWorkstream={activeWorkstream}
              onSelectStage={handleSelectStage}
              onSelectWorkstream={handleSelectWorkstream}
              stageImages={data.stageImages}
            />
          </div>

          <div className="lg:col-span-6">
            {/* Mobile / Tablet Sticky Combined Stage */}
            <div className="lg:hidden sn-exec-sticky-mobile z-30 -mx-2 px-2 mb-6 pb-3 pt-1 bg-gradient-to-b from-[#eff6ff]/95 via-[#eff6ff]/90 to-transparent">
              <ExecutionMorphStage
                activeStage={activeStage}
                activeWorkstream={activeWorkstream}
                onSelectStage={handleSelectStage}
                onSelectWorkstream={handleSelectWorkstream}
                stageImages={data.stageImages}
                compact
              />
            </div>

            <div className="space-y-8 sm:space-y-10">

              {/* STEP 01 */}
              <div
                ref={(el) => {
                  stageRefs.current[0] = el;
                }}
                className="relative flex items-start gap-4 sm:gap-6 group"
              >
                <div
                  aria-hidden="true"
                  className="absolute left-[24px] sm:left-[28px] top-12 sm:top-14 -bottom-8 sm:-bottom-10 w-[2px] -translate-x-1/2 bg-[#008BF8]/35 z-0 pointer-events-none"
                />

                <div
                  className={`node-3d relative z-10 flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl text-[#008BF8] transition-all duration-300 ${
                    activeStage === 0
                      ? "ring-4 ring-[#008BF8]/25 scale-105"
                      : "ring-4 ring-sky-50"
                  }`}
                >
                  <Rocket className="h-5 w-5 sm:h-6 sm:w-6 text-[#008BF8]" />
                </div>

                <div className="bubble-3d-card relative z-10 flex-1 rounded-2xl rounded-tl-xs p-5 sm:p-6">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[8px] top-5 h-4 w-4 rotate-45 border-l border-b border-slate-300 bg-white shadow-[-3px_3px_5px_rgba(15,23,42,0.06)]"
                  />
                  <div className="relative z-10">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#008BF8]">
                      {data.stage1.eyebrow}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 leading-snug mt-1">
                      {data.stage1.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-slate-600 mt-1.5 leading-relaxed font-normal">
                      {data.stage1.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* STEP 02 */}
              <div
                ref={(el) => {
                  stageRefs.current[1] = el;
                }}
                className="relative flex items-start gap-4 sm:gap-6 group"
              >
                <div
                  aria-hidden="true"
                  className="absolute left-[24px] sm:left-[28px] top-12 sm:top-14 -bottom-8 sm:-bottom-10 w-[2px] -translate-x-1/2 bg-[#008BF8]/35 z-0 pointer-events-none"
                />

                <div
                  className={`node-3d relative z-10 flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl text-[#008BF8] transition-all duration-300 ${
                    activeStage === 1
                      ? "ring-4 ring-[#FA0F9C]/25 scale-105"
                      : "ring-4 ring-sky-50"
                  }`}
                >
                  <Store className="h-5 w-5 sm:h-6 sm:w-6 text-[#008BF8]" />
                </div>

                <div className="bubble-3d-card relative z-10 flex-1 rounded-2xl rounded-tl-xs p-5 sm:p-6">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[8px] top-5 h-4 w-4 rotate-45 border-l border-b border-slate-300 bg-white shadow-[-3px_3px_5px_rgba(15,23,42,0.06)]"
                  />
                  <div className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#008BF8]">
                        {data.stage2.eyebrow}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-pink-50 border border-pink-200 text-xs font-bold text-[#FA0F9C] shadow-2xs">
                        <AlertCircle className="w-3.5 h-3.5 text-[#FA0F9C] shrink-0" />
                        {data.stage2.badge}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 leading-snug mt-1">
                      {data.stage2.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-slate-600 mt-1.5 leading-relaxed font-normal">
                      {data.stage2.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* STEP 03 */}
              <div
                ref={(el) => {
                  stageRefs.current[2] = el;
                }}
                className="relative flex items-start gap-4 sm:gap-6 group"
              >
                <div
                  aria-hidden="true"
                  className="absolute left-[24px] sm:left-[28px] top-12 sm:top-14 -bottom-8 sm:-bottom-10 w-[2px] -translate-x-1/2 bg-[#008BF8]/35 z-0 pointer-events-none"
                />

                <div
                  className={`node-3d-beacon relative z-10 flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl text-white transition-all duration-300 ${
                    activeStage === 2
                      ? "ring-4 ring-[#FA0F9C]/35 scale-105"
                      : "ring-4 ring-pink-100/90"
                  }`}
                >
                  <Zap className="h-5 w-5 sm:h-6 sm:w-6 text-white fill-white" />
                </div>

                <div className="gradient-3d-card relative z-10 flex-1 rounded-3xl rounded-tl-sm p-6 sm:p-7">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[8px] top-6 h-4 w-4 rotate-45 bg-[#FA0F9C] shadow-[-3px_3px_5px_rgba(250,15,156,0.3)]"
                  />

                  <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.18] to-transparent"
                      style={{ animation: "glitterSweep 6.5s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
                    />
                    <svg
                      className="absolute top-3.5 right-8 w-4 h-4 text-white"
                      style={{ animation: "sparkleTwinkle 3.2s ease-in-out infinite" }}
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 0L14.2 9.8L24 12L14.2 14.2L12 24L9.8 14.2L0 12L9.8 9.8L12 0Z" />
                    </svg>
                    <svg
                      className="absolute bottom-5 right-12 w-3.5 h-3.5 text-white"
                      style={{ animation: "sparkleTwinkleAlt 3.8s ease-in-out infinite" }}
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 0L14.2 9.8L24 12L14.2 14.2L12 24L9.8 14.2L0 12L9.8 9.8L12 0Z" />
                    </svg>
                  </div>

                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center justify-between pb-3.5 border-b border-white/25">
                      <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-mono font-black uppercase tracking-wider text-black shadow-xs">
                        <span className="w-2 h-2 rounded-full bg-[#FA0F9C] animate-pulse" />
                        <span>{data.stage3.badge}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-white drop-shadow-xs hidden sm:inline">
                        {data.stage3.tagline}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {data.stage3.workstreams.map((ws, idx) => {
                        const isPink = idx % 2 === 0;
                        const isWsHot = activeStage === 2 && activeWorkstream === idx;
                        return (
                          <div
                            key={ws.num}
                            ref={(el) => {
                              workstreamRefs.current[idx] = el;
                            }}
                            onClick={() => handleSelectWorkstream(idx as 0 | 1 | 2)}
                            className={`cassette-3d flex items-start gap-3.5 p-4 sm:p-4.5 rounded-2xl cursor-pointer ${
                              isWsHot
                                ? "ring-2 ring-white/95 -translate-y-0.5 shadow-[0_12px_26px_rgba(15,23,42,0.16)]"
                                : ""
                            }`}
                          >
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-black shadow-xs mt-0.5 ${
                                isPink
                                  ? "bg-pink-50 border-pink-200 text-[#FA0F9C]"
                                  : "bg-sky-50 border-sky-200 text-[#008BF8]"
                              }`}
                            >
                              {ws.num}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <h4 className="text-base font-bold text-black leading-snug">
                                  {ws.title}
                                </h4>
                                <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md hidden sm:inline shadow-2xs">
                                  {ws.chip}
                                </span>
                              </div>
                              <p className="text-sm sm:text-[14.5px] text-black font-medium mt-1 leading-relaxed">
                                {ws.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* STEP 04 */}
              <div
                ref={(el) => {
                  stageRefs.current[3] = el;
                }}
                className="relative flex items-start gap-4 sm:gap-6 group"
              >
                <div
                  className={`node-3d relative z-10 flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl text-[#008BF8] transition-all duration-300 ${
                    activeStage === 3
                      ? "ring-4 ring-emerald-400/35 scale-105"
                      : "ring-4 ring-sky-50"
                  }`}
                >
                  <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-[#008BF8]" />
                </div>

                <div className="bubble-3d-card relative z-10 flex-1 rounded-2xl rounded-tl-xs p-5 sm:p-6">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[8px] top-5 h-4 w-4 rotate-45 border-l border-b border-slate-300 bg-white shadow-[-3px_3px_5px_rgba(15,23,42,0.06)]"
                  />
                  <div className="relative z-10">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#008BF8]">
                      {data.stage4.eyebrow}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 leading-snug mt-1">
                      {data.stage4.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-slate-600 mt-1.5 leading-relaxed font-normal">
                      {data.stage4.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
                      {data.stage4.pills.map((pill) => (
                        <div
                          key={pill}
                          className="cassette-3d flex items-center gap-2 p-3 rounded-xl text-xs font-bold text-slate-900"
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
          </div>

        </div>

      </div>
    </div>
  );
}
