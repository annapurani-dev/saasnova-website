"use client";

import type { ReactNode } from "react";
import { Calendar, ExternalLink, Mail, Phone, ShieldCheck } from "lucide-react";
import type { WebsitePageContent } from "@/types/admin";
import ContactInquiryForm from "@/components/contact/ContactInquiryForm";
import { resolveContactCopy } from "@/components/contact/contactCopy";
import { MobileGlassHero } from "@/components/mobile/shared/MobileUi";

export function MobileContactRow({
  href,
  icon,
  label,
  value,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <a
      href={href}
      className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 active:bg-pink-50/60 border border-slate-200/80 active:border-pink-300 transition-all"
    >
      <div className="w-10 h-10 rounded-xl bg-pink-100 text-[#FA0F9C] flex items-center justify-center shrink-0 shadow-2xs">
        {icon}
      </div>
      <div className="min-w-0">
        <span className="text-xs text-slate-500 font-medium block">{label}</span>
        <strong className="text-[15px] font-bold text-slate-900 truncate block">{value}</strong>
      </div>
    </a>
  );
}

export default function ContactMobile({ pageContent }: { pageContent?: WebsitePageContent | null }) {
  const copy = resolveContactCopy(pageContent);

  return (
    <div className="lg:hidden relative text-slate-900 overflow-x-clip select-none">
      <MobileGlassHero
        id="m-contact-hero"
        eyebrow={copy.heroEyebrow}
        eyebrowIcon={
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
            <Calendar className="w-3.5 h-3.5 text-[#008BF8]" />
          </>
        }
        title={copy.heroTitle}
        subtitle={copy.heroSubtitle}
      />

      <section className="relative px-4 pt-2 pb-8">
        <div className="relative rounded-2xl bg-gradient-to-r from-[#E8F4FD] via-[#F0F7FE] to-[#DDF0FD] border-2 border-[#BAE6FD] shadow-[0_12px_36px_rgba(0,139,248,0.14),0_2px_8px_rgba(0,139,248,0.06)] p-4 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-sky-500/15 border border-sky-400/30 text-[#008BF8] flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-[#008BF8]" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <h3 className="text-base font-bold text-slate-900 tracking-tight leading-snug">
                {copy.calendarHeadline}
              </h3>
              <p className="text-[13px] text-slate-600 leading-snug">{copy.calendarSubtitle}</p>
            </div>
          </div>
          <a
            href={copy.calendarCtaLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-6 h-[48px] rounded-full font-bold text-sm text-white bg-[#FA0F9C] shadow-[0_4px_16px_rgba(250,15,156,0.35)] active:translate-y-[1px] transition-all"
          >
            <Calendar className="w-4 h-4" />
            <span>{copy.calendarCtaText}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>
      </section>

      <section id="m-send-message" className="relative px-4 pb-14 space-y-10 scroll-mt-24">
        <div className="space-y-5">
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
              {copy.directHeading}
            </h2>
            <p className="text-[14px] text-slate-700 leading-relaxed">{copy.directSubtitle}</p>
          </div>
          <div className="rounded-2xl bg-white p-4 border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.05)] space-y-3">
            <MobileContactRow
              href={`mailto:${copy.founderEmail}`}
              icon={<Mail className="w-5 h-5 text-[#FA0F9C]" />}
              label="Founder & Executive"
              value={copy.founderEmail}
            />
            <MobileContactRow
              href={`tel:${copy.directPhone.replace(/[^+\d]/g, "")}`}
              icon={<Phone className="w-5 h-5 text-[#FA0F9C]" />}
              label="Direct Phone"
              value={copy.directPhone}
            />
            <MobileContactRow
              href={`mailto:${copy.marketingEmail}`}
              icon={<Mail className="w-5 h-5 text-[#FA0F9C]" />}
              label="Marketing Inquiries"
              value={copy.marketingEmail}
            />
            <MobileContactRow
              href={`mailto:${copy.supportEmail}`}
              icon={<ShieldCheck className="w-5 h-5 text-[#FA0F9C]" />}
              label="Help Desk & Technical Support"
              value={copy.supportEmail}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">{copy.formHeading}</h2>
            <p className="text-[14px] text-slate-600 leading-relaxed">{copy.formSubtitle}</p>
          </div>
          <div className="rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.06),0_4px_12px_rgba(15,23,42,0.03)] p-5">
            <ContactInquiryForm />
          </div>
        </div>
      </section>
    </div>
  );
}
