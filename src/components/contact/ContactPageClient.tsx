"use client";

import { useCallback, Suspense } from "react";
import { Calendar, Mail, Phone, ExternalLink, ShieldCheck } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import ContactInquiryForm from "@/components/contact/ContactInquiryForm";
import { resolveContactCopy } from "@/components/contact/contactCopy";
import ContactMobile from "@/components/mobile/ContactMobile";
import { useSolutionHashNavigation } from "@/lib/scrollNavigation";
import type { WebsitePageContent } from "@/types/admin";

const CONTACT_HASH_IDS = ["contact-hero", "send-message"] as const;

function ContactContent({ pageContent }: { pageContent?: WebsitePageContent | null }) {
  const handleSectionSelect = useCallback(() => {}, []);
  useSolutionHashNavigation(CONTACT_HASH_IDS, handleSectionSelect);

  const {
    heroEyebrow,
    heroTitle,
    heroSubtitle,
    calendarHeadline,
    calendarSubtitle,
    calendarCtaText,
    calendarCtaLink,
    directHeading,
    directSubtitle,
    founderEmail,
    directPhone,
    marketingEmail,
    supportEmail,
    formHeading,
    formSubtitle,
  } = resolveContactCopy(pageContent);

  return (
    <>
    <ContactMobile pageContent={pageContent} />
    <div className="hidden lg:block relative text-slate-900 overflow-x-clip min-h-screen select-none">
      {/* 1. HERO STAGE */}
      <section
        id="contact-hero"
        data-nav-title="Contact & Booking"
        data-nav-subtitle="Execution Strategy Session"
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
                  <Calendar className="w-3.5 h-3.5 text-[#008BF8]" />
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
      </section>

      {/* 2. CALENDAR PILL */}
      <section className="relative px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pt-6 pb-10">
        <ScrollReveal once={false} variant="up">
          <div className="relative rounded-2xl sm:rounded-full bg-gradient-to-r from-[#E8F4FD] via-[#F0F7FE] to-[#DDF0FD] border-2 border-[#BAE6FD] shadow-[0_12px_36px_rgba(0,139,248,0.14),0_2px_8px_rgba(0,139,248,0.06)] px-6 sm:px-8 py-4 sm:py-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 sm:gap-6">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-sky-500/15 border border-sky-400/30 text-[#008BF8] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5 text-[#008BF8]" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-snug">
                    {calendarHeadline}
                  </h3>
                  <p className="text-xs sm:text-[13.5px] text-slate-600 font-normal leading-tight">
                    {calendarSubtitle}
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                <a
                  href={calendarCtaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 rounded-full font-bold text-xs sm:text-sm text-white bg-[#FA0F9C] hover:bg-[#d80884] shadow-[0_4px_16px_rgba(250,15,156,0.35)] hover:shadow-[0_8px_24px_rgba(250,15,156,0.5)] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{calendarCtaText}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 3. DIRECT CHANNELS + INQUIRY FORM */}
      <section
        id="send-message"
        data-nav-title="Send Message"
        data-nav-subtitle="Inquiry Form"
        className="relative py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto scroll-mt-24 lg:scroll-mt-28"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT PANEL: DIRECT CONTACT INFO */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28 self-start">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                {directHeading}
              </h2>
              <p className="text-[14px] text-slate-700 leading-relaxed font-normal">
                {directSubtitle}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.05)] space-y-3">
              <a
                href={`mailto:${founderEmail}`}
                className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 hover:bg-pink-50/60 border border-slate-200/80 hover:border-pink-300 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-pink-100 text-[#FA0F9C] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                  <Mail className="w-5 h-5 text-[#FA0F9C]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-slate-500 font-medium block">
                    Founder &amp; Executive
                  </span>
                  <strong className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#FA0F9C] transition-colors truncate block">
                    {founderEmail}
                  </strong>
                </div>
              </a>

              <a
                href={`tel:${directPhone.replace(/[^+\d]/g, "")}`}
                className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 hover:bg-pink-50/60 border border-slate-200/80 hover:border-pink-300 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-pink-100 text-[#FA0F9C] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                  <Phone className="w-5 h-5 text-[#FA0F9C]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-slate-500 font-medium block">
                    Direct Phone
                  </span>
                  <strong className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#FA0F9C] transition-colors truncate block">
                    {directPhone}
                  </strong>
                </div>
              </a>

              <a
                href={`mailto:${marketingEmail}`}
                className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 hover:bg-pink-50/60 border border-slate-200/80 hover:border-pink-300 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-pink-100 text-[#FA0F9C] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                  <Mail className="w-5 h-5 text-[#FA0F9C]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-slate-500 font-medium block">
                    Marketing Inquiries
                  </span>
                  <strong className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#FA0F9C] transition-colors truncate block">
                    {marketingEmail}
                  </strong>
                </div>
              </a>

              <a
                href={`mailto:${supportEmail}`}
                className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 hover:bg-pink-50/60 border border-slate-200/80 hover:border-pink-300 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-pink-100 text-[#FA0F9C] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-5 h-5 text-[#FA0F9C]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-slate-500 font-medium block">
                    Help Desk &amp; Technical Support
                  </span>
                  <strong className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#FA0F9C] transition-colors truncate block">
                    {supportEmail}
                  </strong>
                </div>
              </a>
            </div>
          </div>

          {/* RIGHT PANEL: DYNAMIC ELEVATED INQUIRY FORM */}
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {formHeading}
              </h2>
              <p className="text-[14px] text-slate-600 leading-relaxed font-normal">
                {formSubtitle}
              </p>
            </div>

            <div className="rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.06),0_4px_12px_rgba(15,23,42,0.03)] p-6 sm:p-8">
              <ContactInquiryForm />
            </div>
          </div>
        </div>
      </section>
    </div>
    </>
  );
}

export default function ContactPageClient({
  pageContent,
}: {
  pageContent?: WebsitePageContent | null;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ContactContent pageContent={pageContent} />
    </Suspense>
  );
}
