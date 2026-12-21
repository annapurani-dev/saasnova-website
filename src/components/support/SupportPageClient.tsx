"use client";

import { useCallback } from "react";
import { Headphones, Mail, Phone } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import SupportTicketForm from "@/components/support/SupportTicketForm";
import { resolveSupportCopy } from "@/components/support/supportCopy";
import SupportMobile from "@/components/mobile/SupportMobile";
import { useSolutionHashNavigation } from "@/lib/scrollNavigation";
import type { WebsitePageContent } from "@/types/admin";

const SUPPORT_HASH_IDS = ["support-hero", "support-ticket"] as const;

export default function SupportPageClient({
  pageContent,
}: {
  pageContent?: WebsitePageContent | null;
}) {
  const handleSectionSelect = useCallback(() => {}, []);
  useSolutionHashNavigation(SUPPORT_HASH_IDS, handleSectionSelect);

  const {
    heroEyebrow,
    heroTitle,
    heroSubtitle,
    directHeading,
    directSubtitle,
    supportEmail,
    supportPhone,
    formHeading,
    formSubtitle,
  } = resolveSupportCopy(pageContent);

  return (
    <>
    <SupportMobile pageContent={pageContent} />
    <div className="hidden lg:block relative text-slate-900 overflow-x-clip min-h-screen select-none">
      {/* 1. HERO STAGE */}
      <section
        id="support-hero"
        data-nav-title="Support & Operations"
        data-nav-subtitle="Help Desk & Commitments"
        className="relative px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-60px)] sm:min-h-[calc(100vh-62px)] lg:h-[calc(100vh-62px)] flex flex-col justify-center -mt-[60px] sm:-mt-[62px] pt-[86px] sm:pt-[96px] pb-10 sm:pb-12 overflow-hidden scroll-mt-28 lg:scroll-mt-32 select-none"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 w-[950px] lg:w-[1300px] h-[550px] bg-[radial-gradient(ellipse_at_center,rgba(0,139,248,0.18)_0%,rgba(186,230,253,0.25)_35%,rgba(250,15,156,0.06)_65%,transparent_80%)] blur-[90px]"
        />

        <ScrollReveal once={false} variant="up" className="relative z-10 mx-auto w-full max-w-6xl">
          <div className="relative mx-auto w-full">
            <div
              style={{
                background:
                  "linear-gradient(135deg, #BAE6FD 0%, #CEEAFE 30%, #E2F2FE 60%, #EDF6FE 85%, #F2F8FE 100%)",
                boxShadow:
                  "0 35px 75px -15px rgba(15, 23, 42, 0.18), 0 18px 38px -10px rgba(0, 139, 248, 0.22), 0 4px 12px rgba(15, 23, 42, 0.06), inset 0 2px 1px rgba(255, 255, 255, 0.95), inset 0 -2px 3px rgba(0, 139, 248, 0.12)",
              }}
              className="relative overflow-hidden rounded-tl-[68px] sm:rounded-tl-[80px] rounded-br-[68px] sm:rounded-br-[80px] rounded-tr-[24px] rounded-bl-[24px] px-6 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-20 flex flex-col justify-center text-center space-y-4"
            >
              <div className="pointer-events-none absolute -top-20 left-1/3 w-[500px] h-[260px] rounded-full bg-white/60 blur-[70px]" />
              <div className="pointer-events-none absolute bottom-0 left-0 w-[460px] h-[300px] rounded-full bg-[#008BF8]/20 blur-[100px]" />

              <div className="relative z-10 space-y-4 text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-sky-300/80 text-xs font-mono font-bold uppercase tracking-wider text-slate-800 shadow-sm backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
                  <Headphones className="w-3.5 h-3.5 text-[#008BF8]" />
                  <span>{heroEyebrow}</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black tracking-tight text-slate-900 leading-[1.12]">
                  {heroTitle}
                </h1>

                <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-normal max-w-2xl mx-auto">
                  {heroSubtitle}
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        <div className="absolute inset-x-0 bottom-0 h-[1.5px] pointer-events-none z-30" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FA0F9C]/50 via-[#008BF8]/60 to-transparent opacity-90" />
        </div>
      </section>

      {/* 2. DIRECT CONTACT & SUBMIT TICKET */}
      <section
        id="support-ticket"
        data-nav-title="Submit Ticket"
        data-nav-subtitle="Support Desk & Inquiries"
        className="relative px-4 sm:px-6 lg:px-8 py-16 sm:py-20 max-w-6xl mx-auto scroll-mt-24 lg:scroll-mt-28"
      >
        <div className="pointer-events-none absolute -top-40 left-1/4 w-[540px] h-[540px] rounded-full bg-[#008BF8]/6 blur-[140px]" />
        <div className="pointer-events-none absolute bottom-10 right-1/4 w-[540px] h-[540px] rounded-full bg-[#FA0F9C]/5 blur-[140px]" />

        <ScrollReveal once={true} variant="up">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                  {directHeading}
                </h2>
                <p className="text-base sm:text-[17px] text-slate-700 leading-relaxed font-normal">
                  {directSubtitle}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.05)] space-y-3.5">
                <a
                  href={`mailto:${supportEmail}`}
                  className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 hover:bg-pink-50/60 border border-slate-200/80 hover:border-pink-300 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-pink-100 text-[#FA0F9C] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
                    <Mail className="w-5 h-5 text-[#FA0F9C]" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">
                      Support Inbox
                    </span>
                    <strong className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#FA0F9C] transition-colors block">
                      {supportEmail}
                    </strong>
                  </div>
                </a>

                <a
                  href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`}
                  className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 hover:bg-pink-50/60 border border-slate-200/80 hover:border-pink-300 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-pink-100 text-[#FA0F9C] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
                    <Phone className="w-5 h-5 text-[#FA0F9C]" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-medium block">
                      Direct Phone
                    </span>
                    <strong className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#FA0F9C] transition-colors block">
                      {supportPhone}
                    </strong>
                  </div>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {formHeading}
                </h2>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed font-normal">
                  {formSubtitle}
                </p>
              </div>

              <div className="rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.06),0_4px_12px_rgba(15,23,42,0.03)] p-6 sm:p-8">
                <SupportTicketForm />
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
    </>
  );
}
