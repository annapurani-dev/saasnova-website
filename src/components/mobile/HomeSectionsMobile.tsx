"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import Studio3DVisual from "@/components/Studio3DVisual";
import type { BrandStory } from "@/components/ExecutiveTestimonials";
import type { HomeStorefrontData } from "@/components/StorefrontSection";

const MARQUEE_CSS = `
  @keyframes m-logo-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  .m-logo-track { animation: m-logo-marquee var(--m-marquee-duration, 40s) linear infinite; }
  @media (prefers-reduced-motion: reduce) { .m-logo-track { animation: none; } }
`;

export function ClientLogosMobile({
  logos,
  headline = "Trusted by 100+ SaaS ISVs Scaling with Hyperscalers",
}: {
  logos: { name: string; src: string }[];
  headline?: string;
}) {
  if (!logos.length) return null;
  const loop = [...logos, ...logos];

  return (
    <div className="lg:hidden relative w-full select-none space-y-3">
      <style>{MARQUEE_CSS}</style>
      <div className="flex items-center justify-center gap-3 px-2 text-center">
        <div className="h-px w-6 shrink-0 bg-gradient-to-r from-transparent via-slate-300 to-slate-400" />
        <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-800 font-display">{headline}</h2>
        <div className="h-px w-6 shrink-0 bg-gradient-to-l from-transparent via-slate-300 to-slate-400" />
      </div>
      <div className="relative overflow-hidden py-2">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#F0F7FE]/90 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#F0F7FE]/90 to-transparent" />
        <div
          className="m-logo-track flex w-max items-center"
          style={{ ["--m-marquee-duration" as string]: `${Math.max(20, logos.length * 3)}s` }}
        >
          {loop.map((client, idx) => (
            <div
              key={`m-logo-${client.name}-${idx}`}
              aria-hidden={idx >= logos.length}
              className="flex h-12 w-[132px] shrink-0 items-center justify-center px-3"
            >
              <Image
                src={client.src}
                alt={idx >= logos.length ? "" : client.name}
                width={180}
                height={48}
                style={{ width: "auto", height: "auto" }}
                className={`object-contain ${
                  client.name === "Arctic Wolf" ? "max-h-9" : client.name === "Postman" ? "max-h-6" : "max-h-7 max-w-full"
                }`}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ExecutiveTestimonialsMobile({
  stories = [],
  heading = "What Our Clients Say",
  subheading = "Trusted by leading ISVs and enterprises worldwide.",
}: {
  stories?: BrandStory[];
  heading?: string;
  subheading?: string;
}) {
  const total = stories.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);

  const goTo = useCallback((company: number, sub: number) => {
    setIsFading(true);
    window.setTimeout(() => {
      setActiveIndex(company);
      setSubIndex(sub);
      setIsFading(false);
    }, 170);
  }, []);

  const safeIndex = activeIndex < total ? activeIndex : 0;
  const story = stories[safeIndex];
  const subCount = story?.testimonials.length ?? 0;

  useEffect(() => {
    if (total === 0) return;
    const timer = window.setInterval(() => {
      if (subIndex < subCount - 1) goTo(safeIndex, subIndex + 1);
      else goTo((safeIndex + 1) % total, 0);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [goTo, safeIndex, subIndex, subCount, total]);

  if (!story) return null;
  const testimonial = story.testimonials[subIndex] || story.testimonials[0];
  const slots = total === 1 ? [0] : [-1, 0, 1];

  return (
    <div className="lg:hidden relative w-full select-none space-y-5 overflow-x-hidden">
      <div className="text-center space-y-2">
        <h2 className="text-[28px] font-black tracking-tight text-slate-900 leading-[1.12]">{heading}</h2>
        <p className="text-[15px] text-slate-500 font-medium">{subheading}</p>
      </div>

      <div className="flex items-center justify-center gap-3 py-2">
        {slots.map((offset) => {
          const idx = (safeIndex + offset + total * 10) % total;
          const s = stories[idx];
          const isCenter = offset === 0;
          return (
            <button
              key={`m-slot-${offset}-${s.id}`}
              type="button"
              onClick={() => goTo(idx, 0)}
              aria-label={`View testimonial from ${s.company}`}
              aria-pressed={isCenter}
              className={`relative shrink-0 flex items-center justify-center bg-transparent ${
                isCenter ? "w-[150px] h-[56px] z-10" : "w-[92px] h-[44px] opacity-60"
              }`}
            >
              <Image
                src={s.logoSrc}
                alt={s.company}
                width={200}
                height={60}
                style={{ width: "auto", height: "auto" }}
                className={`w-auto object-contain ${
                  isCenter ? "max-h-11 max-w-[140px]" : "max-h-7 max-w-[84px] grayscale opacity-60"
                }`}
              />
              {isCenter && (
                <span className="absolute -bottom-1.5 w-7 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_10px_#008BF8]" />
              )}
            </button>
          );
        })}
      </div>

      <div className="relative rounded-3xl bg-gradient-to-br from-[#E8F4FD] via-[#F0F7FE] to-[#DDF0FD] border-2 border-[#BAE6FD] shadow-[0_24px_70px_-15px_rgba(0,139,248,0.22),0_4px_20px_rgba(0,139,248,0.08)] p-5 text-center">
        <div
          aria-hidden="true"
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 rotate-45 bg-[#EAF5FE] border-t-2 border-l-2 border-[#BAE6FD]"
        />
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
          <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-gradient-to-br from-[#008BF8]/25 via-sky-400/20 to-transparent blur-3xl" />
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-bl from-[#FA0F9C]/18 via-purple-300/12 to-transparent blur-3xl" />
        </div>
        <div className={`relative z-10 transition-opacity duration-200 ${isFading ? "opacity-0" : "opacity-100"}`}>
          <blockquote className="py-3">
            <p className="text-[17px] font-normal text-slate-900 leading-[1.5] tracking-tight font-serif">
              &ldquo;{testimonial.quote}&rdquo;
            </p>
          </blockquote>
          <div className="mt-3 pt-3 border-t border-sky-200/60 flex items-center justify-between gap-3 text-left">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#008BF8] to-[#FA0F9C] p-[2px] shadow-sm shrink-0">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-xs text-[#008BF8]">
                  {testimonial.initials || testimonial.name.slice(0, 2).toUpperCase()}
                </div>
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 tracking-tight leading-snug">{testimonial.name}</h3>
                <p className="text-xs text-slate-600 font-medium leading-tight">{testimonial.role}</p>
                {story.testimonials.length > 1 && (
                  <div className="flex items-center gap-1.5 pt-1.5">
                    {story.testimonials.map((t, idx) => (
                      <button
                        key={`m-dot-${t.name}`}
                        type="button"
                        onClick={() => goTo(safeIndex, idx)}
                        aria-label={`View quote by ${t.name}`}
                        className={`rounded-full transition-all ${
                          idx === subIndex ? "w-6 h-2 bg-[#008BF8] shadow-[0_0_8px_#008BF8]" : "w-2 h-2 bg-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
            {story.logoSrc && (
              <Image
                src={story.logoSrc}
                alt=""
                aria-hidden="true"
                width={120}
                height={40}
                className="w-auto h-auto max-w-[72px] max-h-7 object-contain opacity-25 shrink-0"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const STOREFRONT_FLOW_NODES = [
  { num: "01", label: "Catalog Hub", src: "/images/solutions/sf-1.jpg", alt: "Branded Storefront Catalog Hub", isGrad: false },
  { num: "02", label: "60s CPPO", src: "/images/solutions/sf-2.jpg", alt: "60-Second CPPO Webhook Engine", isGrad: true },
  { num: "03", label: "EDP Close", src: "/images/how-we-execute/stage-4.jpg", alt: "EDP Drawdown & Co-Sell", isGrad: false },
] as const;

export function StorefrontSectionMobile({ data }: { data?: HomeStorefrontData | null }) {
  if (!data) return null;
  const secondaryExternal = data.secondaryCtaLink.startsWith("http");

  return (
    <div className="lg:hidden relative w-full space-y-6">
      <div className="space-y-3">
        <h2 className="text-[28px] font-black tracking-tight text-slate-900 leading-[1.14]">{data.headline}</h2>
        <p className="text-[15px] text-slate-600 leading-relaxed">{data.description}</p>
      </div>

      <div className="space-y-3">
        {data.bulletins.map((b, idx) => {
          const isPink = idx % 2 === 1;
          return (
            <div key={b.num} className="card-3d p-4 rounded-2xl flex items-start gap-3.5">
              <span
                className={`px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold shrink-0 mt-0.5 shadow-2xs border ${
                  isPink ? "bg-pink-50 text-[#FA0F9C] border-pink-200/90" : "bg-sky-50 text-[#008BF8] border-sky-200/90"
                }`}
              >
                {b.num}
              </span>
              <div className="min-w-0">
                <h3 className="font-bold text-base text-slate-900 leading-snug">{b.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-0.5">{b.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-start justify-between gap-0.5">
        {STOREFRONT_FLOW_NODES.map((node, idx) => (
          <div key={node.num} className="contents">
            <div className="flex flex-col items-center text-center gap-1.5 min-w-0 flex-1">
              <div
                className={`inline-flex items-center gap-1 rounded-full bg-white/95 pl-0.5 pr-2 py-0.5 border shadow-[0_6px_16px_rgba(0,139,248,0.12)] ${
                  node.isGrad ? "border-[#FA0F9C]" : "border-[#008BF8]"
                }`}
              >
                <span
                  className={`flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full font-mono text-[8px] font-black text-white ${
                    node.isGrad ? "bg-gradient-to-tr from-[#FA0F9C] to-[#008BF8]" : "bg-gradient-to-br from-[#38BDF8] to-[#008BF8]"
                  }`}
                >
                  {node.num}
                </span>
                <span className="text-[10px] font-extrabold text-slate-900 whitespace-nowrap">{node.label}</span>
              </div>
              <Studio3DVisual src={node.src} alt={node.alt} sizes="96px" className="w-[88px] h-[72px]" />
            </div>
            {idx < STOREFRONT_FLOW_NODES.length - 1 && (
              <div className="flex items-center gap-0.5 shrink-0 pt-10" aria-hidden="true">
                <span className="w-1 h-1 rounded-full bg-[#008BF8]" />
                <span className="w-1 h-1 rounded-full bg-[#9B4DFF]" />
                <span className="w-1 h-1 rounded-full bg-[#FA0F9C]" />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card-3d relative rounded-3xl p-6 space-y-4 overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#008BF8] via-[#FA0F9C] to-transparent" />
        <div className="absolute -top-3 -right-2 pointer-events-none text-slate-900/[0.05] w-24 h-24" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
            <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
          </svg>
        </div>
        <Image src={data.quoteLogo} alt="Partner" width={60} height={36} className="relative z-10 h-7 w-auto object-contain" />
        <blockquote className="relative z-10 text-sm text-slate-700 leading-relaxed italic">
          &ldquo;{data.quoteText}&rdquo;
        </blockquote>
        <div className="relative z-10 pt-4 flex items-center gap-3 border-t border-slate-200/70">
          <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#008BF8] to-[#FA0F9C] text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
            {data.quoteInitials}
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm text-slate-900 leading-snug">{data.quoteAuthor}</div>
            <div className="text-xs text-slate-500 font-medium leading-snug mt-0.5">{data.quoteRole}</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Link
          href={data.primaryCtaLink}
          className="group inline-flex items-center justify-center gap-2.5 rounded-full px-5 h-[50px] text-sm font-extrabold text-white bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] active:scale-[0.98] transition-all"
        >
          <span>{data.primaryCtaText}</span>
          <ArrowRight className="h-4.5 w-4.5 shrink-0" />
        </Link>
        <Link
          href={data.secondaryCtaLink}
          target={secondaryExternal ? "_blank" : undefined}
          rel={secondaryExternal ? "noopener noreferrer" : undefined}
          className="group inline-flex items-center justify-center gap-2.5 rounded-full border-[1.5px] border-[#008BF8]/30 bg-[#008BF8]/[0.08] px-5 h-[50px] text-sm font-bold text-[#008BF8] shadow-[0_2px_12px_rgba(0,139,248,0.08)] active:scale-[0.98] transition-all"
        >
          <Calendar className="h-4.5 w-4.5 shrink-0" />
          <span>{data.secondaryCtaText}</span>
        </Link>
      </div>
    </div>
  );
}
