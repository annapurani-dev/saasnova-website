"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { ROLE_ACCENT_TEXT, type CareerRole } from "@/components/careers/careersData";
import type { WebsitePageContent } from "@/types/admin";
import CareerApplyDialog from "@/components/careers/CareerApplyDialog";
import {
  LINKEDIN_JOBS_URL,
  LinkedInIcon,
  resolveOpenRolesCopy,
} from "@/components/careers/OpenRolesSection";
import {
  MobileCtaBand,
  MobileGlassHero,
  PINK_PILL_BUTTON,
} from "@/components/mobile/shared/MobileUi";

const APPLY_BUTTON =
  "group inline-flex items-center justify-center gap-2 rounded-full px-6 h-[46px] text-sm font-extrabold text-white whitespace-nowrap bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32)] active:scale-[0.98] transition-all w-full shrink-0";
const LINKEDIN_BUTTON =
  "group inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-slate-200/90 bg-white px-5 h-[46px] text-sm font-bold text-slate-800 whitespace-nowrap shadow-2xs active:scale-[0.98] transition-all w-full shrink-0";

export default function CareersMobile({
  initialRoleId,
  roles,
  pageContent,
}: {
  initialRoleId?: string | null;
  roles: CareerRole[];
  pageContent?: WebsitePageContent | null;
}) {
  const copy = resolveOpenRolesCopy(pageContent);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(initialRoleId ?? null);
  const [modalOpen, setModalOpen] = useState(false);
  const [roleValue, setRoleValue] = useState("");
  const dossierRef = useRef<HTMLDivElement>(null);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || null;

  const handleRoleToggle = (roleId: string) => {
    const next = selectedRoleId === roleId ? null : roleId;
    setSelectedRoleId(next);
    if (next) {
      window.requestAnimationFrame(() =>
        dossierRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      );
    }
  };

  const openApplyModal = (preselectedRole: string) => {
    setRoleValue(preselectedRole);
    setModalOpen(true);
  };

  return (
    <div className="lg:hidden relative text-slate-900 overflow-x-clip">
      <MobileGlassHero
        id="m-careers-hero"
        eyebrow={pageContent?.heroEyebrow || "Careers at SaaSNova"}
        title={pageContent?.heroTitle || "Build real pipeline with hyperscaler teams."}
        subtitle={
          pageContent?.heroSubtitle ||
          "Remote, high-ownership roles. You work directly with AWS partner teams, ACE co-sell submissions and Marketplace deals."
        }
      />

      <section
        id="m-open-roles"
        className="relative px-4 py-12 border-b border-slate-200/60 scroll-mt-24 select-none"
      >
        <div className="text-center space-y-2">
          <h2 className="text-[26px] font-black text-slate-900 tracking-tight leading-[1.16]">
            {copy.rolesHeading}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{copy.rolesSubtitle}</p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {roles.map((role) => {
            const isSelected = selectedRoleId === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => handleRoleToggle(role.id)}
                className={`w-full text-left rounded-2xl h-[118px] ${
                  isSelected
                    ? "p-[2px] bg-gradient-to-r from-[#FA0F9C] via-[#008BF8] to-[#008BF8] shadow-[0_4px_0_#bae6fd]"
                    : "card-3d bg-white border border-slate-200/90 p-3.5 flex flex-col justify-between gap-2"
                }`}
              >
                <div
                  className={
                    isSelected
                      ? "w-full h-full bg-white rounded-[14px] p-3 flex flex-col justify-between gap-2"
                      : "w-full h-full flex flex-col justify-between gap-2"
                  }
                >
                  <div className="flex items-start justify-between gap-1.5 min-w-0 w-full">
                    <span
                      className={`font-bold tracking-tight leading-snug line-clamp-3 text-[12.5px] ${
                        isSelected ? "text-slate-900 font-extrabold" : "text-slate-700"
                      }`}
                    >
                      {role.title}
                    </span>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-[#008BF8] shadow-[0_0_6px_#008BF8] shrink-0 mt-1" />
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full border truncate max-w-full ${
                      isSelected
                        ? "bg-white text-slate-800 font-bold border-[#008BF8]/30 shadow-2xs"
                        : "bg-slate-100 text-slate-600 font-semibold border-slate-200"
                    }`}
                  >
                    <MapPin
                      className={`w-2.5 h-2.5 shrink-0 ${isSelected ? "text-[#008BF8]" : "text-slate-500"}`}
                    />
                    <span className="truncate">{role.cardLocation}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {!selectedRole && (
          <p className="text-center text-xs text-slate-500 font-bold mt-4">
            ↑ Select a position to view details &amp; apply
          </p>
        )}

        <div ref={dossierRef} className="pt-4 scroll-mt-24">
          {!selectedRole ? (
            <div className="card-3d rounded-3xl p-7 text-center space-y-3 bg-white/70 border border-slate-200/80 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#008BF8] border border-sky-100 flex items-center justify-center mx-auto shadow-xs">
                <MapPin className="w-6 h-6 text-[#008BF8]" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Select a Position to View Role Details
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Click any open role card above to inspect deliverables, scope of ownership, compensation, and direct application options.
              </p>
            </div>
          ) : (
            <RoleDossier role={selectedRole} onApply={openApplyModal} />
          )}
        </div>
      </section>

      <MobileCtaBand id="m-open-application">
        <h2 className="text-2xl font-black tracking-tight text-slate-900 leading-[1.18] mb-3">
          {copy.bottomHeading}
        </h2>
        <blockquote className="text-sm italic font-medium text-slate-700 leading-relaxed mb-3">
          &ldquo;{copy.bottomQuote}&rdquo;
        </blockquote>
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 mb-6">
          <div className="relative w-6 h-6 rounded-full overflow-hidden border border-slate-200 shrink-0">
            <Image
              src={copy.founderQuoteAvatar}
              alt={copy.bottomAuthorName}
              width={24}
              height={24}
              className="object-cover w-full h-full"
            />
          </div>
          <strong className="text-slate-900 font-bold">{copy.bottomAuthorName}</strong>
          <span className="text-slate-300">·</span>
          <span className="text-[#008BF8] font-semibold">{copy.bottomAuthorRole}</span>
        </div>
        <button
          type="button"
          onClick={() => openApplyModal("Open Application")}
          className={`${PINK_PILL_BUTTON} mb-5`}
        >
          <span>{copy.bottomCtaLabel}</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-slate-500 pt-3 border-t border-sky-200/80">
          <a href={`mailto:${copy.bottomEmail}`} className="hover:text-[#008BF8]">
            {copy.bottomEmail}
          </a>
          <span className="text-slate-300">·</span>
          <a href={`tel:${copy.bottomPhone.replace(/[^+\d]/g, "")}`} className="hover:text-[#008BF8]">
            {copy.bottomPhone}
          </a>
        </div>
      </MobileCtaBand>

      <CareerApplyDialog
        open={modalOpen}
        roleValue={roleValue}
        onClose={() => setModalOpen(false)}
        variant="sheet"
      />
    </div>
  );
}

function ApplyButtons({ role, onApply }: { role: CareerRole; onApply: (r: string) => void }) {
  return (
    <div className="flex flex-col gap-2.5 w-full">
      <button type="button" onClick={() => onApply(role.applyOption)} className={APPLY_BUTTON}>
        <span>Apply Now</span>
        <ArrowRight className="w-4 h-4" />
      </button>
      <a href={LINKEDIN_JOBS_URL} target="_blank" rel="noopener noreferrer" className={LINKEDIN_BUTTON}>
        <LinkedInIcon className="w-4 h-4" />
        <span>Apply on LinkedIn</span>
      </a>
    </div>
  );
}

function RoleDossier({ role, onApply }: { role: CareerRole; onApply: (r: string) => void }) {
  return (
    <div className="card-3d rounded-3xl p-5 space-y-6">
      <div className="space-y-4 pb-5 border-b border-slate-100">
        <div className="inline-flex flex-wrap items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-300 text-[11px] font-mono font-bold text-slate-800">
          <MapPin className="w-3.5 h-3.5 text-[#008BF8]" />
          <span>{role.detailLocation || role.cardLocation}</span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-600 font-normal">{role.workMode}</span>
        </div>
        {role.code && (
          <p className={`text-[11px] font-mono font-black uppercase tracking-wider ${ROLE_ACCENT_TEXT[role.accent] ?? ROLE_ACCENT_TEXT.sky}`}>
            {role.code}
          </p>
        )}
        <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">{role.fullTitle}</h3>
        {role.cardSummary && (
          <p className="text-[13.5px] text-slate-600 leading-relaxed">{role.cardSummary}</p>
        )}
        <ApplyButtons role={role} onApply={onApply} />
      </div>

      <div className="bg-[#F0F7FF] border border-sky-200/90 shadow-[0_2px_0_#bae6fd] rounded-2xl p-5 space-y-2">
        <h4 className="text-xs font-mono font-black uppercase tracking-wider text-[#008BF8]">ABOUT THE ROLE</h4>
        <p className="text-sm text-slate-700 leading-relaxed">{role.aboutRole}</p>
      </div>

      <div className="space-y-3.5">
        <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-800">
          WHAT YOU WILL OWN &amp; DELIVER
        </h4>
        {role.ownership.map((group) => (
          <div key={group.title} className="card-3d rounded-2xl p-5 space-y-3">
            <h5 className="text-sm font-bold text-slate-900">{group.title}</h5>
            <ul className="space-y-2 pl-4">
              {group.bullets.map((b) => (
                <li key={b} className="text-[13px] text-slate-600 leading-relaxed list-disc marker:text-[#008BF8]">
                  {b}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="card-3d rounded-2xl p-5 space-y-3.5">
        <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-800">WHO YOU ARE</h4>
        {role.whoYouAreIntro && (
          <p className="text-sm text-slate-600 leading-relaxed font-medium">{role.whoYouAreIntro}</p>
        )}
        <ul className="space-y-2.5">
          {role.whoYouAre.map((item) => (
            <li key={item} className="text-[13px] text-slate-700 leading-relaxed flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#008BF8] shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        {role.whoYouAreOutro && <p className="text-xs text-slate-500 italic pt-1">{role.whoYouAreOutro}</p>}
      </div>

      <div className="card-3d rounded-2xl p-5 space-y-3.5">
        <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-800">WHAT YOU WILL GAIN</h4>
        <div className="space-y-3.5">
          {role.whatYouWillGain.map((g) => (
            <div key={g.label} className="space-y-1">
              <span className="text-[13px] font-bold text-slate-900 block">{g.label}</span>
              <span className="text-[13px] text-slate-600 leading-relaxed block">{g.description}</span>
            </div>
          ))}
        </div>
        {role.workEnvironment && (
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <span className="text-xs font-bold text-slate-900 block">Work Environment</span>
            <ul className="space-y-1 pl-4 text-xs text-slate-600 list-disc marker:text-[#008BF8]">
              {role.workEnvironment.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="bg-[#F0F7FF] border border-sky-200/90 shadow-[0_2px_0_#bae6fd] rounded-2xl p-5 space-y-4 text-center">
        <div className="space-y-1">
          <h5 className="text-base font-bold text-slate-900 tracking-tight">How to Apply</h5>
          <p className="text-sm text-slate-600 leading-relaxed">{role.howToApply}</p>
        </div>
        <ApplyButtons role={role} onApply={onApply} />
      </div>
    </div>
  );
}
