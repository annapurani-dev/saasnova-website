"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, Calendar, Mail } from "lucide-react";
import type { AboutPageData } from "@/types/about";
import type { WebsitePageContent } from "@/types/admin";
import {
  HorizonLine,
  MobileCtaBand,
  MobileGlassHero,
  MobilePlatform,
  MobileSectionHeader,
  OUTLINE_PILL_BUTTON,
  PINK_PILL_BUTTON,
} from "@/components/mobile/shared/MobileUi";

const BUBBLE_CARD_CSS = `
  .m-bubble-card {
    background: linear-gradient(175deg, #ffffff 0%, #fafcff 55%, #edf3fa 100%);
    border: 1px solid rgba(203, 213, 225, 0.9);
    border-top: 2px solid #ffffff;
    border-bottom: 3.5px solid #cbd5e1;
    box-shadow:
      inset 0 2px 1px rgba(255, 255, 255, 1),
      0 1px 0 #e2e8f0,
      0 2px 0 #d4dde9,
      0 3px 0 #c4d0e0,
      0 14px 28px -4px rgba(15, 23, 42, 0.1),
      0 20px 40px -8px rgba(0, 139, 248, 0.12);
  }
  .m-node-badge {
    background: #ffffff;
    border: 2px solid #7dd3fc;
    border-top: 2px solid #ffffff;
    border-bottom: 3.5px solid #38bdf8;
    box-shadow: inset 0 2px 1px rgba(255, 255, 255, 1), 0 4px 14px rgba(0, 139, 248, 0.2);
  }
`;

const BADGE_STYLE =
  "bg-sky-50 text-[#008BF8] border-sky-200/90 shadow-[0_1px_2px_rgba(0,139,248,0.08)]";

export default function AboutMobile({
  data,
  pageContent,
}: {
  data: AboutPageData | null;
  pageContent?: WebsitePageContent | null;
}) {
  const hero = data?.hero
    ? {
        eyebrow: pageContent?.heroEyebrow || data.hero.eyebrow,
        title: pageContent?.heroTitle || data.hero.title,
        subtitle: pageContent?.heroSubtitle || data.hero.subtitle,
      }
    : null;
  const journey = data?.journey;
  const founder = data?.founder;
  const team = data?.team;
  const clients = data?.clients;
  const philosophy = data?.philosophy;

  return (
    <div className="lg:hidden relative text-slate-900 overflow-x-clip">
      <style>{BUBBLE_CARD_CSS}</style>

      {hero ? (
        <MobileGlassHero
          id="m-about-hero"
          eyebrow={hero.eyebrow}
          title={hero.title}
          subtitle={hero.subtitle}
        />
      ) : null}

      {journey ? (
        <section
          id="m-journey"
          className="relative px-4 py-12 border-b border-slate-200/60 scroll-mt-24 select-none"
        >
          <div className="space-y-3">
            <h2 className="text-[26px] font-black tracking-tight text-slate-900 leading-[1.16]">
              {journey.headline}
            </h2>
            <p className="text-[17px] font-bold text-slate-700 tracking-tight leading-snug">
              {journey.subheadline}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">{journey.narrative}</p>
          </div>

          <div className="mt-8 space-y-6">
            {journey.stages.map((stage) => (
              <div key={stage.badge} className="space-y-3">
                <div className="m-node-badge inline-flex py-2.5 px-4 rounded-2xl ring-4 ring-sky-50">
                  <span className="font-mono text-xs font-black tracking-wider uppercase text-[#008BF8]">
                    {stage.badge}
                  </span>
                </div>
                <div className="m-bubble-card rounded-2xl rounded-tl-xs p-5">
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{stage.title}</h3>
                  <p className="text-sm text-slate-700 leading-relaxed pt-2">
                    {stage.body}{" "}
                    <strong className="text-slate-900 font-semibold">{stage.highlight}</strong>
                  </p>
                </div>
              </div>
            ))}
          </div>
          <HorizonLine tone="blue" />
        </section>
      ) : null}

      {founder ? (
        <section
          id="m-founder"
          style={{ background: "linear-gradient(180deg, #070D1E 0%, #0A1228 50%, #050A16 100%)" }}
          className="relative px-4 pt-12 pb-20 text-white scroll-mt-24 select-none overflow-hidden"
        >
          <HorizonLine position="top" />
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[240px] h-[240px] rounded-full bg-gradient-to-tr from-[#FA0F9C]/35 via-[#008BF8]/40 to-cyan-400/30 blur-3xl opacity-90"
              />
              <div className="relative z-10 w-52">
                <Image
                  src={founder.avatar}
                  alt={founder.name}
                  width={400}
                  height={400}
                  className="w-full h-auto object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.65)]"
                />
              </div>
            </div>
            <div className="space-y-1.5 max-w-[300px]">
              <h3 className="text-2xl font-black text-white tracking-tight">{founder.name}</h3>
              <p className="text-sm font-bold text-[#008BF8]">{founder.role}</p>
              <p className="text-sm text-slate-300 leading-relaxed pt-0.5">{founder.byline}</p>
            </div>
          </div>

          <div className="mt-10 space-y-7">
            <MobileSectionHeader dark title={founder.headline} subtitle={founder.subtitle} />
            <div className="relative pl-5 border-l-[3px] border-[#008BF8]">
              <div
                aria-hidden="true"
                className="absolute -top-4 right-0 text-6xl font-serif text-white/10 pointer-events-none leading-none"
              >
                &rdquo;
              </div>
              <blockquote className="relative z-10 text-[17px] text-slate-100 font-medium leading-[1.6] tracking-tight italic pr-4">
                &ldquo;{founder.quote}&rdquo;
              </blockquote>
            </div>
            <div className="divide-y divide-white/10 border-t border-white/10">
              <div className="py-4 space-y-2">
                <h4 className="text-lg font-bold text-white tracking-tight">{founder.experienceTitle}</h4>
                <p className="text-sm text-slate-200/90 leading-relaxed">{founder.experienceBody}</p>
              </div>
              <div className="py-4 space-y-2">
                <h4 className="text-lg font-bold text-white tracking-tight">{founder.philosophyTitle}</h4>
                <p className="text-sm text-slate-200/90 leading-relaxed">{founder.philosophyBody}</p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-[1px] inset-x-0 w-full pointer-events-none z-20">
            <svg
              className="w-full h-10 text-white fill-current block"
              viewBox="0 0 1440 80"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0,0 C360,65 1080,65 1440,0 L1440,80 L0,80 Z" />
            </svg>
          </div>
        </section>
      ) : null}

      {team ? <TeamMobile team={team} /> : null}

      {clients ? (
        <section
          id="m-clients"
          className="relative px-4 py-12 border-b border-slate-200/60 scroll-mt-24 select-none overflow-hidden"
        >
          <MobileSectionHeader title={clients.headline} subtitle={clients.subtitle} />
          <div className="mt-6">
            <MobilePlatform className="space-y-4">
              <div className="rounded-[1.25rem] bg-white/40 p-3 border border-sky-100/60">
                <div className="grid grid-cols-3 gap-2 items-center">
                  {clients.items.map((client) => (
                    <div key={client.name} className="h-[64px] flex items-center justify-center p-1.5">
                      {client.logoSrc ? (
                        <Image
                          src={client.logoSrc}
                          alt={client.name}
                          width={180}
                          height={60}
                          className="h-7 w-auto max-w-[88px] object-contain"
                        />
                      ) : (
                        <span className="font-display font-black text-xs tracking-tight text-slate-800 text-center">
                          {client.name}
                        </span>
                      )}
                    </div>
                  ))}
                  <div className="h-[64px] flex flex-col items-center justify-center p-1 text-center">
                    <span className="text-sm font-black tracking-tight text-slate-900 leading-none">
                      {clients.moreBadgeTitle}
                    </span>
                    <span className="mt-1 text-[7.5px] font-mono font-bold tracking-widest text-[#008BF8] uppercase">
                      {clients.moreBadgeSubtitle}
                    </span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200/80 grid grid-cols-2 gap-4 text-center">
                {clients.stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="text-xl font-black text-slate-900 tracking-tight">{stat.value}</p>
                    <p className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </MobilePlatform>
          </div>
        </section>
      ) : null}

      {philosophy ? (
        <MobileCtaBand id="m-philosophy">
          <h2 className="text-2xl font-black tracking-tight text-slate-900 leading-[1.18] mb-3">
            {philosophy.headline}
          </h2>
          <blockquote className="text-sm italic font-medium text-slate-700 leading-relaxed mb-3">
            &ldquo;{philosophy.quote}&rdquo;
          </blockquote>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 mb-6">
            <div className="relative w-6 h-6 rounded-full overflow-hidden border border-slate-200 shrink-0">
              <Image
                src={philosophy.authorAvatar}
                alt={philosophy.authorName}
                width={24}
                height={24}
                className="object-cover w-full h-full"
              />
            </div>
            <strong className="text-slate-900 font-bold">{philosophy.authorName}</strong>
            <span className="text-slate-300">·</span>
            <span className="text-[#008BF8] font-semibold">{philosophy.authorRole}</span>
          </div>
          <div className="flex flex-col gap-3 mb-5">
            <a
              href={philosophy.primaryCtaLink}
              target="_blank"
              rel="noopener noreferrer"
              className={PINK_PILL_BUTTON}
            >
              <Calendar className="h-4 w-4 shrink-0" />
              <span>{philosophy.primaryCtaText}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </a>
            <a href={philosophy.secondaryCtaLink} className={OUTLINE_PILL_BUTTON}>
              <Mail className="h-4 w-4 shrink-0" />
              <span>{philosophy.secondaryCtaText}</span>
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-slate-500 pt-3 border-t border-sky-200/80">
            <a href={`mailto:${philosophy.email}`} className="hover:text-[#008BF8]">
              {philosophy.email}
            </a>
            <span className="text-slate-300">·</span>
            <a href={`tel:${philosophy.phone.replace(/[^+\d]/g, "")}`} className="hover:text-[#008BF8]">
              {philosophy.phone}
            </a>
          </div>
        </MobileCtaBand>
      ) : null}
    </div>
  );
}

function TeamMobile({ team }: { team: NonNullable<AboutPageData["team"]> }) {
  const stars = team.stars ?? [];
  const [selectedId, setSelectedId] = useState<string>(stars[0]?.id || "");
  const active = stars.find((s) => s.id === selectedId) || stars[0];

  return (
    <section
      id="m-stars"
      className="relative px-4 py-12 border-b border-slate-200/60 scroll-mt-24 select-none overflow-hidden"
    >
      <MobileSectionHeader title={team.headline} subtitle={team.subtitle} />
      {active ? (
        <div className="mt-6">
          <MobilePlatform>
            <div className="rounded-[1.25rem] bg-slate-50 p-2.5 shadow-[inset_0_2px_6px_rgba(15,23,42,0.04)] border border-slate-200/70 space-y-2.5">
              <div
                style={{
                  background:
                    "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 45%, rgba(0, 139, 248, 0.12) 100%)",
                }}
                className="relative rounded-2xl border border-[#008BF8] shadow-[0_16px_36px_rgba(0,139,248,0.14),0_2px_0_#93c5fd] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-16 h-16 rounded-full p-[2px] shrink-0 shadow-md bg-gradient-to-tr from-[#008BF8] via-sky-400 to-[#008BF8]">
                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-display font-black text-2xl overflow-hidden">
                      {active.image ? (
                        <img src={active.image} alt={active.name} className="w-full h-full object-cover rounded-full" />
                      ) : (
                        <span className="text-[#008BF8]">{active.initials}</span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`text-[9.5px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full border whitespace-nowrap ${BADGE_STYLE}`}
                  >
                    {active.region}
                  </span>
                </div>
                <div className="space-y-2 pt-4">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${BADGE_STYLE}`}
                  >
                    {active.role}
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">{active.name}</h3>
                  <p className="text-[13px] text-slate-600 leading-relaxed">{active.bio}</p>
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {stars
                  .filter((s) => s.id !== active.id)
                  .map((star) => (
                    <button
                      key={star.id}
                      type="button"
                      onClick={() => setSelectedId(star.id)}
                      className="snap-start shrink-0 w-[54px] h-[190px] rounded-2xl border border-slate-200/90 bg-white shadow-[0_2px_4px_rgba(15,23,42,0.03)] p-1.5 flex flex-col items-center justify-between active:border-[#008BF8]"
                    >
                      <span className="w-7 h-7 rounded-full bg-gradient-to-b from-white to-slate-100 flex items-center justify-center font-display font-black text-[11px] text-slate-700 shadow-xs border border-slate-200/80 shrink-0">
                        {star.initials}
                      </span>
                      <span
                        style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
                        className="flex-1 my-1 text-[11px] font-black tracking-widest text-slate-700 uppercase rotate-180 whitespace-nowrap overflow-hidden"
                      >
                        {star.name}
                      </span>
                      <span className="flex flex-col items-center leading-[1.2] shrink-0 pb-1">
                        <span className="text-[7px] font-mono font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                          {star.bottomLine1}
                        </span>
                        <span className="text-[7px] font-mono font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                          {star.bottomLine2}
                        </span>
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          </MobilePlatform>
        </div>
      ) : null}
    </section>
  );
}
