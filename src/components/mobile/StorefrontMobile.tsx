"use client";

import Image from "next/image";
import { ArrowRight, Calendar, Check, Store } from "lucide-react";
import Studio3DVisual from "@/components/Studio3DVisual";
import type { StorefrontClientProps } from "@/components/solutions/StorefrontClient";
import {
  DEFAULT_STOREFRONT_CTA,
  DEFAULT_STOREFRONT_JOURNEY_HEADLINE,
  DEFAULT_STOREFRONT_JOURNEY_PHASES,
  DEFAULT_STOREFRONT_JOURNEY_SUBTITLE,
} from "@/lib/livePageDefaults";
import { ExecutiveTestimonialsMobile } from "@/components/mobile/HomeSectionsMobile";
import { MobileClosingCta, MobileGlassHero } from "@/components/mobile/shared/MobileUi";

const MARQUEE_CSS = `
  @keyframes m-sf-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  .m-sf-track { animation: m-sf-marquee var(--m-sf-duration, 30s) linear infinite; }
  .m-sf-track.m-sf-rev { animation-direction: reverse; }
  @media (prefers-reduced-motion: reduce) { .m-sf-track { animation: none; } }
`;

function LogoMarqueeRow({
  logos,
  reverse = false,
}: {
  logos: { name: string; src: string }[];
  reverse?: boolean;
}) {
  if (!logos.length) return null;
  const loop = [...logos, ...logos];
  return (
    <div className="relative overflow-hidden py-2">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#F0F7FE]/90 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#F0F7FE]/90 to-transparent" />
      <div
        className={`m-sf-track flex w-max items-center ${reverse ? "m-sf-rev" : ""}`}
        style={{ ["--m-sf-duration" as string]: `${Math.max(18, logos.length * 4)}s` }}
      >
        {loop.map((client, idx) => (
          <div
            key={`${client.name}-${idx}`}
            aria-hidden={idx >= logos.length}
            className="flex h-14 w-[150px] shrink-0 items-center justify-center px-3"
          >
            <Image
              src={client.src}
              alt={idx >= logos.length ? "" : client.name}
              width={180}
              height={48}
              style={{ width: "auto", height: "auto" }}
              className={`object-contain ${
                client.name === "Arctic Wolf"
                  ? "max-h-10"
                  : client.name === "Postman"
                  ? "max-h-12"
                  : client.name === "Carahsoft" || client.name === "Contrast Security"
                  ? "max-h-7"
                  : "max-h-8 max-w-full"
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function StorefrontMobile({
  pageContent,
  ecosystemHeading,
  ecosystemSubtitle,
  row1Logos,
  row2Logos,
  journeyHeadline,
  journeySubtitle,
  journeyPhases,
  testimonialsHeading,
  testimonialsSubheading,
  stories,
  closingCta,
}: StorefrontClientProps) {
  const ecosystemSection = pageContent?.sections?.find((s) => s.id === "ecosystem");
  const ctaSection = pageContent?.sections?.find(
    (s) => s.id === "closing-cta" || s.id === "architecture"
  );
  const heroTitle = pageContent?.heroTitle;
  const phases =
    journeyPhases && journeyPhases.length > 0 ? journeyPhases : DEFAULT_STOREFRONT_JOURNEY_PHASES;
  const resolvedClosing = { ...DEFAULT_STOREFRONT_CTA, ...closingCta };

  return (
    <div className="lg:hidden">
      <style>{MARQUEE_CSS}</style>

      <MobileGlassHero
        id="m-storefront-hero"
        eyebrow={pageContent?.heroEyebrow || "OFFICIAL AWS MARKETPLACE STOREFRONT LAUNCH PARTNER"}
        eyebrowIcon={
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shadow-[0_0_8px_#008BF8]" />
            <Store className="w-3.5 h-3.5 text-[#008BF8]" />
          </>
        }
        title={
          !heroTitle || heroTitle === "Pioneering the Next Storefront Experience." ? (
            <>
              Pioneering the Next <span className="text-gradient">Storefront Experience.</span>
            </>
          ) : (
            heroTitle
          )
        }
        subtitle={
          pageContent?.heroSubtitle ||
          "SaaSNova helped shape the AWS Marketplace Storefront journey — from concept to launch, enabling branded seller destinations for ISVs and enterprises."
        }
      />

      <section id="m-partner-ecosystem" className="relative px-4 py-12 scroll-mt-24 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-[26px] font-black text-slate-900 tracking-tight leading-[1.16]">
            {ecosystemHeading || ecosystemSection?.headline || "Our Partner Ecosystem"}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {ecosystemSubtitle ||
              ecosystemSection?.subtitle ||
              "Trusted by 100+ leading SaaS ISVs scaling their co-sell and transaction volume through AWS Marketplace Storefront."}
          </p>
        </div>
        <div className="-mx-4 space-y-2">
          <LogoMarqueeRow logos={row1Logos} />
          <LogoMarqueeRow logos={row2Logos} reverse />
        </div>
      </section>

      <section id="m-what-we-helped-build" className="relative px-4 py-12 scroll-mt-24">
        <div className="space-y-3">
          <div className="h-1.5 w-12 bg-[#008BF8] rounded-full" />
          <h2 className="text-[26px] font-black text-slate-900 tracking-tight leading-[1.16]">
            {journeyHeadline || DEFAULT_STOREFRONT_JOURNEY_HEADLINE}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {journeySubtitle || DEFAULT_STOREFRONT_JOURNEY_SUBTITLE}
          </p>
        </div>

        <div className="mt-8 space-y-10">
          {phases.map((phase, idx) => (
            <div
              key={`${phase.badge}-${idx}`}
              className={`space-y-5 ${idx > 0 ? "pt-10 border-t border-slate-200/80" : ""}`}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#008BF8] text-[#008BF8] shadow-sm flex items-center justify-center font-mono font-black text-base">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-mono font-black text-[#008BF8] uppercase tracking-wider">
                  {phase.badge}
                </div>
              </div>

              {phase.visualSrc && (
                <div className="flex justify-center">
                  <Studio3DVisual
                    src={phase.visualSrc}
                    alt={phase.visualAlt || phase.title}
                    sizes="160px"
                    className="w-40 h-34"
                  />
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-900 tracking-tight leading-snug">{phase.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{phase.description}</p>
              </div>

              {phase.deliverables.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-[11px] font-mono font-black text-slate-400 uppercase tracking-wider">
                    {phase.deliverablesLabel || "Core Deliverables"}
                  </div>
                  <ul className="space-y-2 text-[13px] text-slate-700">
                    {phase.deliverables.map((deliv, dIdx) => (
                      <li key={dIdx} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#008BF8] shrink-0 mt-0.5" />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section id="m-testimonials" className="relative px-4 py-12 border-t border-slate-200/60 scroll-mt-24">
        <ExecutiveTestimonialsMobile
          stories={stories}
          heading={testimonialsHeading || "What Our Partners & Leaders Say"}
          subheading={
            testimonialsSubheading ||
            "Verified validation from AWS Marketplace leadership and Storefront launch partners."
          }
        />
      </section>

      <MobileClosingCta
        id="m-storefront-cta"
        headline={resolvedClosing.headline}
        subtitle={resolvedClosing.subtitle}
        primary={{
          href:
            closingCta?.primaryCtaLink ||
            ctaSection?.ctaLink ||
            pageContent?.heroCtaLink ||
            resolvedClosing.primaryCtaLink,
          text:
            closingCta?.primaryCtaText ||
            ctaSection?.ctaText ||
            pageContent?.heroCtaText ||
            resolvedClosing.primaryCtaText,
          leadingIcon: <Calendar className="h-4 w-4 shrink-0" />,
          trailingIcon: <ArrowRight className="h-4 w-4 shrink-0" />,
          newTab: true,
        }}
        secondary={{
          href: closingCta?.secondaryCtaLink || pageContent?.heroSecondaryCtaLink || resolvedClosing.secondaryCtaLink,
          text: closingCta?.secondaryCtaText || pageContent?.heroSecondaryCtaText || resolvedClosing.secondaryCtaText,
          trailingIcon: <ArrowRight className="h-4 w-4 shrink-0" />,
        }}
        email={resolvedClosing.email}
        phone={resolvedClosing.phone}
      />
    </div>
  );
}
