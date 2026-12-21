"use client";

import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Calendar, CheckCircle2, Cloud, Handshake, Layers, Users } from "lucide-react";
import AllianceEmbeddedDossier from "@/components/partners/AllianceEmbeddedDossier";
import type { PartnerDossier } from "@/components/partners/partnersData";
import type { WebsitePageContent } from "@/types/admin";
import { DEFAULT_PARTNERS_PAGE_COPY } from "@/lib/livePageDefaults";
import { MobileClosingCta, MobileGlassHero } from "@/components/mobile/shared/MobileUi";

type PartnersCopy = typeof DEFAULT_PARTNERS_PAGE_COPY;

export interface MobileHyperscalerCard {
  id: string;
  cloudParam: string;
  name: string;
  tag: string;
  tagColor: string;
  logo: string;
  briefDesc: string;
}

export interface MobileAllianceMotion {
  key: string;
  tag: string;
  title: string;
  subtitle: string;
  partnerName: string;
  logo: string;
}

export default function PartnersMobile({
  isAllianceView,
  pageContent,
  copy,
  hyperscalerCards,
  engagementTracks,
  whyIcons,
  selectedCloud,
  onSelectCloud,
  onRegister,
  allianceMotions,
  selectedAllianceId,
  onToggleAlliance,
  activeAlliance,
}: {
  isAllianceView: boolean;
  pageContent?: WebsitePageContent | null;
  copy: PartnersCopy;
  hyperscalerCards: MobileHyperscalerCard[];
  engagementTracks: { icon: LucideIcon; label: string }[];
  whyIcons: LucideIcon[];
  selectedCloud: string;
  onSelectCloud: (cloud: string) => void;
  onRegister: () => void;
  allianceMotions: MobileAllianceMotion[];
  selectedAllianceId: string | null;
  onToggleAlliance: (key: string) => void;
  activeAlliance: PartnerDossier | null;
}) {
  if (!isAllianceView) {
    return (
      <div className="lg:hidden">
        <MobileGlassHero
          id="m-cloud-hero"
          eyebrow={pageContent?.heroEyebrow || "Cloud GTM Partners"}
          eyebrowIcon={
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
              <Cloud className="w-3.5 h-3.5 text-[#008BF8]" />
            </>
          }
          title={pageContent?.heroTitle || "Partner with SaaSNova on AWS Marketplace GTM."}
          subtitle={
            pageContent?.heroSubtitle ||
            "We work alongside AWS and technology partners to help ISVs list, co-sell and close through AWS Marketplace."
          }
        />

        <section id="m-cloud-nexus" className="relative px-4 pt-8 pb-14 scroll-mt-24 space-y-5">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-[26px] font-black text-slate-900 tracking-tight leading-[1.16]">
              {copy.cloudTracksHeadline}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{copy.cloudTracksSubtitle}</p>
          </div>

          <div className="space-y-3">
            {hyperscalerCards.map((card) => {
              const isSelected = selectedCloud === card.cloudParam;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelectCloud(card.cloudParam)}
                  aria-pressed={isSelected}
                  className={`w-full rounded-3xl px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-all ${
                    isSelected
                      ? "border border-[#008BF8] ring-2 ring-[#008BF8]/25 shadow-[0_4px_18px_rgba(0,139,248,0.16),0_2px_0_#cbd5e1] bg-gradient-to-r from-sky-50/80 via-white to-pink-50/30"
                      : "bg-white border border-slate-200/90 shadow-[0_2px_0_#e2e8f0,0_4px_10px_rgba(15,23,42,0.03)]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 flex items-center justify-center shrink-0">
                      <Image
                        src={card.logo}
                        alt={card.name}
                        width={44}
                        height={44}
                        className="max-h-9 max-w-9 object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-[13.5px] font-bold text-slate-900">{card.name}</span>
                        <span
                          className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${card.tagColor} shrink-0`}
                        >
                          {card.tag}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-slate-500 leading-snug mt-0.5">{card.briefDesc}</p>
                    </div>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      isSelected
                        ? "bg-gradient-to-r from-[#FA0F9C] to-[#008BF8] text-white shadow-xs"
                        : "border-2 border-slate-200"
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-center py-1">
            <div className="w-7 h-7 rounded-full bg-gradient-to-r from-sky-50 to-pink-50 border border-sky-200 text-[#008BF8] flex items-center justify-center shadow-xs">
              <ArrowRight className="w-3.5 h-3.5 rotate-90" />
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-[0_1px_0_#e2e8f0,0_2px_0_#d5dee9,0_16px_40px_-8px_rgba(15,23,42,0.08)] p-5 space-y-6">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#008BF8]/70 via-[#FA0F9C]/70 to-transparent" />

            <div className="space-y-3.5">
              <h3 className="text-lg font-black text-slate-900 leading-tight">{copy.cloudUnlockHeading}</h3>
              <div className="grid grid-cols-2 gap-2">
                {engagementTracks.map((track) => {
                  const TrackIcon = track.icon;
                  return (
                    <div
                      key={track.label}
                      className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/80 shadow-2xs"
                    >
                      <div className="w-6 h-6 rounded-lg bg-white text-[#008BF8] border border-slate-200/60 flex items-center justify-center shrink-0 shadow-2xs">
                        <TrackIcon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[11.5px] font-semibold text-slate-800 leading-snug">{track.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">{copy.cloudWhyHeading}</h4>
                <p className="text-xs text-slate-500">{copy.cloudWhySubtitle}</p>
              </div>
              <div className="space-y-3">
                {copy.cloudWhyBenefits.map((b, i) => {
                  const Icon = whyIcons[i] || Users;
                  return (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80 shadow-2xs space-y-1.5"
                    >
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-sky-100 to-pink-100 text-[#008BF8] border border-sky-200/50 flex items-center justify-center shadow-2xs">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h5 className="text-[13px] font-bold text-slate-900 leading-snug">{b.title}</h5>
                      <p className="text-[11.5px] text-slate-600 leading-relaxed">{b.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={onRegister}
                className="w-full h-[48px] rounded-xl font-extrabold text-[13px] text-white bg-[#FA0F9C] shadow-[0_1px_0_#9d006c,0_3px_0_#85005b,0_10px_25px_rgba(250,15,156,0.38)] active:translate-y-0.5 transition-all flex items-center justify-center"
              >
                <span className="truncate">
                  Register as {selectedCloud === "Google Cloud" ? "GCP" : selectedCloud} SME
                </span>
              </button>
            </div>
          </div>
        </section>

        <MobileClosingCta
          id="m-cloud-cta"
          headline={copy.cloudCta.headline}
          subtitle={copy.cloudCta.subtitle}
          primary={{
            href: copy.cloudCta.primaryCtaLink,
            text: copy.cloudCta.primaryCtaText,
            leadingIcon: <Handshake className="h-4 w-4 shrink-0" />,
            trailingIcon: <ArrowRight className="h-4 w-4 shrink-0" />,
          }}
          secondary={{
            href: copy.cloudCta.secondaryCtaLink,
            text: copy.cloudCta.secondaryCtaText,
            leadingIcon: <Calendar className="h-4 w-4 shrink-0" />,
            newTab: true,
          }}
          email={copy.cloudCta.email}
          phone={copy.cloudCta.phone}
        />
      </div>
    );
  }

  const toggleAlliance = (key: string) => {
    const opening = selectedAllianceId !== key;
    onToggleAlliance(key);
    if (opening) {
      window.setTimeout(() => {
        document.getElementById("m-alliance-dossier")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  };

  return (
    <div className="lg:hidden">
      <MobileGlassHero
        id="m-alliance-hero"
        eyebrow={copy.allianceHeroEyebrow}
        eyebrowIcon={
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
            <Layers className="w-3.5 h-3.5 text-[#008BF8]" />
          </>
        }
        title={
          copy.allianceHeroTitle === DEFAULT_PARTNERS_PAGE_COPY.allianceHeroTitle ? (
            <>
              Integrated Software Tools, <span className="text-gradient">Engineering &amp; Gov Contracts.</span>
            </>
          ) : (
            copy.allianceHeroTitle
          )
        }
        subtitle={copy.allianceHeroSubtitle}
      />

      <section id="m-strategic-alliances-stage" className="relative px-4 pt-8 pb-14 scroll-mt-24 space-y-8">
        <div className="text-center space-y-3">
          <h2 className="text-[26px] font-black tracking-tight text-slate-900 leading-[1.16]">
            {copy.allianceStageHeadline}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{copy.allianceStageSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-9 pt-6">
          {allianceMotions.map((motion) => {
            const isSelected = selectedAllianceId === motion.key;
            return (
              <button
                key={motion.key}
                type="button"
                onClick={() => toggleAlliance(motion.key)}
                aria-pressed={isSelected}
                className={`relative pt-9 pb-5 px-5 rounded-tl-2xl rounded-br-2xl rounded-tr-xs rounded-bl-xs text-left transition-colors flex flex-col ${
                  isSelected
                    ? "bg-white border-2 border-[#008BF8] shadow-[0_12px_32px_rgba(0,139,248,0.16)] ring-4 ring-[#008BF8]/10"
                    : "bg-white/95 border border-slate-200/90 shadow-2xs"
                }`}
              >
                <div
                  className={`absolute -top-7 left-5 z-20 h-13 flex items-center justify-center transition-transform ${
                    isSelected ? "scale-110" : ""
                  }`}
                >
                  <Image
                    src={motion.logo}
                    alt={motion.partnerName}
                    width={180}
                    height={52}
                    className="h-10 w-auto object-contain max-w-[150px] drop-shadow-xs"
                  />
                </div>
                <div className="space-y-2 mt-1">
                  <div>
                    <span
                      className={`text-[9.5px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        isSelected
                          ? "bg-sky-50 text-[#008BF8] border-sky-200/80"
                          : "bg-slate-50 text-slate-500 border-slate-200/70"
                      }`}
                    >
                      {motion.tag}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-slate-900 tracking-tight leading-snug">{motion.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{motion.subtitle}</p>
                </div>
                {isSelected && (
                  <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-x-7 border-x-transparent border-t-7 border-t-[#008BF8]" />
                )}
              </button>
            );
          })}
        </div>

        {activeAlliance ? (
          <div id="m-alliance-dossier" className="pt-2 scroll-mt-24">
            <AllianceEmbeddedDossier
              partner={activeAlliance}
              onClose={() => onToggleAlliance(activeAlliance.id)}
            />
          </div>
        ) : (
          <div className="text-center pt-1 text-xs font-mono font-medium text-slate-400">
            Select an alliance above to explore verified deliverables, technical architecture, and joint GTM execution.
          </div>
        )}
      </section>

      <MobileClosingCta
        id="m-alliance-cta"
        headline={copy.allianceCta.headline}
        subtitle={copy.allianceCta.subtitle}
        primary={{
          href: copy.allianceCta.primaryCtaLink,
          text: copy.allianceCta.primaryCtaText,
          leadingIcon: <Handshake className="h-4 w-4 shrink-0" />,
          trailingIcon: <ArrowRight className="h-4 w-4 shrink-0" />,
        }}
        secondary={{
          href: copy.allianceCta.secondaryCtaLink,
          text: copy.allianceCta.secondaryCtaText,
          leadingIcon: <Calendar className="h-4 w-4 shrink-0" />,
          newTab: true,
        }}
        email={copy.allianceCta.email}
        phone={copy.allianceCta.phone}
      />
    </div>
  );
}
