"use client";

import ScrollReveal from "@/components/ScrollReveal";
import type { WebsitePageContent } from "@/types/admin";

export default function CareersHeroSection({
  pageContent,
}: {
  pageContent?: WebsitePageContent | null;
}) {
  return (
    <section
      id="careers-hero"
      data-nav-title="Careers"
      data-nav-subtitle="Operator Culture"
      className="relative px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-60px)] sm:min-h-[calc(100vh-62px)] lg:h-[calc(100vh-62px)] flex flex-col justify-center -mt-[60px] sm:-mt-[62px] pt-[86px] sm:pt-[96px] pb-10 sm:pb-12 overflow-hidden scroll-mt-28 lg:scroll-mt-32 select-none"
    >
      {/* ── Atmospheric Radial Floor Light beneath the Floating Stage ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 w-[950px] lg:w-[1300px] h-[550px] bg-[radial-gradient(ellipse_at_center,rgba(0,139,248,0.18)_0%,rgba(186,230,253,0.25)_35%,rgba(250,15,156,0.06)_65%,transparent_80%)] blur-[90px]"
      />

      <ScrollReveal once={false} variant="up" className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="relative mx-auto w-full">
          
          {/* ════════════════════════════════════════════════════════════════════════════
              TRUE 3D ELEVATED ASYMMETRICAL STAGE
              ════════════════════════════════════════════════════════════════════════════ */}
          <div
            style={{
              background:
                "linear-gradient(135deg, #BAE6FD 0%, #CEEAFE 30%, #E2F2FE 60%, #EDF6FE 85%, #F2F8FE 100%)",
              boxShadow:
                "0 35px 75px -15px rgba(15, 23, 42, 0.18), 0 18px 38px -10px rgba(0, 139, 248, 0.22), 0 4px 12px rgba(15, 23, 42, 0.06), inset 0 2px 1px rgba(255, 255, 255, 0.95), inset 0 -2px 3px rgba(0, 139, 248, 0.12)",
            }}
            className="relative overflow-hidden rounded-tl-[68px] sm:rounded-tl-[80px] rounded-br-[68px] sm:rounded-br-[80px] rounded-tr-[24px] rounded-bl-[24px] px-6 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-20 flex flex-col justify-center text-center"
          >
            
            {/* Specular Ambient Glow inside Stage */}
            <div className="pointer-events-none absolute -top-20 left-1/3 w-[500px] h-[260px] rounded-full bg-white/60 blur-[70px]" />
            <div className="pointer-events-none absolute bottom-0 left-0 w-[460px] h-[300px] rounded-full bg-[#008BF8]/20 blur-[100px]" />

            <div className="relative z-10 space-y-4 text-center max-w-3xl mx-auto">
              {/* Eyebrow Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-sky-300/80 text-xs font-mono font-bold uppercase tracking-wider text-slate-800 shadow-sm backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8]" />
                <span>{pageContent?.heroEyebrow || "Careers at SaaSNova"}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black tracking-tight text-slate-900 leading-[1.12]">
                {pageContent?.heroTitle ||
                  "Build real pipeline with hyperscaler teams."}
              </h1>

              <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-2xl mx-auto font-normal">
                {pageContent?.heroSubtitle ||
                  "Remote, high-ownership roles. You work directly with AWS partner teams, ACE co-sell submissions and Marketplace deals."}
              </p>
            </div>
          </div>

        </div>
      </ScrollReveal>

      {/* ── Precision Horizon Gradient Line Connecting to Open Roles Section ── */}
      <div className="absolute inset-x-0 bottom-0 h-[1.5px] pointer-events-none z-30" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FA0F9C]/50 via-[#008BF8]/60 to-transparent opacity-90" />
      </div>
    </section>
  );
}