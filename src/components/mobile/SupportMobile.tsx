"use client";

import { Headphones, Mail, Phone } from "lucide-react";
import type { WebsitePageContent } from "@/types/admin";
import SupportTicketForm from "@/components/support/SupportTicketForm";
import { resolveSupportCopy } from "@/components/support/supportCopy";
import { MobileContactRow } from "@/components/mobile/ContactMobile";
import { MobileGlassHero } from "@/components/mobile/shared/MobileUi";

export default function SupportMobile({ pageContent }: { pageContent?: WebsitePageContent | null }) {
  const copy = resolveSupportCopy(pageContent);

  return (
    <div className="lg:hidden relative text-slate-900 overflow-x-clip select-none">
      <MobileGlassHero
        id="m-support-hero"
        eyebrow={copy.heroEyebrow}
        eyebrowIcon={
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
            <Headphones className="w-3.5 h-3.5 text-[#008BF8]" />
          </>
        }
        title={copy.heroTitle}
        subtitle={copy.heroSubtitle}
      />

      <section id="m-support-ticket" className="relative px-4 py-12 space-y-10 scroll-mt-24">
        <div className="space-y-5">
          <div className="space-y-2.5">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
              {copy.directHeading}
            </h2>
            <p className="text-[15px] text-slate-700 leading-relaxed">{copy.directSubtitle}</p>
          </div>
          <div className="rounded-2xl bg-white p-4 border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.05)] space-y-3">
            <MobileContactRow
              href={`mailto:${copy.supportEmail}`}
              icon={<Mail className="w-5 h-5 text-[#FA0F9C]" />}
              label="Support Inbox"
              value={copy.supportEmail}
            />
            <MobileContactRow
              href={`tel:${copy.supportPhone.replace(/[^+\d]/g, "")}`}
              icon={<Phone className="w-5 h-5 text-[#FA0F9C]" />}
              label="Direct Phone"
              value={copy.supportPhone}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">{copy.formHeading}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{copy.formSubtitle}</p>
          </div>
          <div className="rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.06),0_4px_12px_rgba(15,23,42,0.03)] p-5">
            <SupportTicketForm />
          </div>
        </div>
      </section>
    </div>
  );
}
