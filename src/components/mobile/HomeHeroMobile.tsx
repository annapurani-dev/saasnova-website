"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Play, X } from "lucide-react";
import type { WebsitePageContent } from "@/types/admin";
import { briefingEmbedUrl } from "@/lib/youtube";
import { trackEvent } from "@/lib/trackEvent";

const CALENDLY =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws";

const DEFAULT_CLOUD_LOGOS = [
  { id: "aws", label: "AWS Marketplace", logo: "/media/logos/cloud/aws.svg" },
  { id: "azure", label: "Microsoft Azure", logo: "/media/logos/cloud/microsoft-azure.svg" },
  { id: "gcp", label: "Google Cloud", logo: "/media/logos/cloud/google-cloud.svg" },
];

export interface HeroCloudLogo {
  id?: string;
  name?: string;
  label?: string;
  src?: string;
  logo?: string;
}

interface HomeHeroMobileProps {
  pageContent?: WebsitePageContent | null;
  cloudLogos?: HeroCloudLogo[];
}

/** Mobile & tablet-portrait (< 1024px) Home Hero: the desktop column order, stacked. */
export default function HomeHeroMobile({
  pageContent,
  cloudLogos,
}: HomeHeroMobileProps) {
  const modalId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const displayCloudLogos =
    cloudLogos && cloudLogos.length > 0
      ? cloudLogos.map((item, idx) => ({
          id: item.id || `cloud-${idx}`,
          label: item.label || item.name || "Cloud Partner",
          logo: item.logo || item.src || "/media/logos/cloud/aws.svg",
        }))
      : DEFAULT_CLOUD_LOGOS;

  const ctaLink = pageContent?.heroCtaLink || CALENDLY;
  const briefingSrc = briefingEmbedUrl(pageContent?.heroSecondaryCtaLink);
  const ctaExternal = ctaLink.startsWith("http");
  const portraitSrc =
    pageContent?.heroImageUrl && pageContent.heroImageUrl !== "/hero-graphic.png"
      ? pageContent.heroImageUrl
      : "/jen-cutout.png";

  const openVideo = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    trackEvent("video_play", { video_title: "Executive briefing" });
    setIsPlaying(true);
    if (!dialog.open) {
      dialog.showModal();
    }
  }, []);

  const closeVideo = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setIsPlaying(false);
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  return (
    <section
      id="m-hero"
      aria-label="SaaSNova Overview"
      className="lg:hidden relative w-full overflow-hidden bg-transparent text-slate-900 pt-4 sm:pt-6 scroll-mt-24"
    >
      <div className="mx-auto w-full max-w-2xl px-5 sm:px-6 space-y-4">
        <h1 className="text-[2.05rem] min-[390px]:text-[2.2rem] min-[430px]:text-[2.4rem] sm:text-[3rem] font-black tracking-[-0.03em] leading-[1.07] text-slate-900 text-balance">
          {pageContent?.heroTitle ? (
            pageContent.heroTitle.includes("Operator-led") ? (
              <>
                The <span className="text-gradient">Operator-led</span>{" "}
                {pageContent.heroTitle.replace(/^The\s+Operator-led\s*/i, "")}
              </>
            ) : (
              pageContent.heroTitle
            )
          ) : (
            <>
              The <span className="text-gradient">Operator-led</span> GTM
              Execution Engine for SaaS ISVs
            </>
          )}
        </h1>

        <div className="flex items-center gap-6 sm:gap-8">
          {displayCloudLogos.map((cloud) => (
            <div
              key={cloud.id}
              title={cloud.label}
              className="flex items-center justify-center shrink-0"
            >
              <Image
                src={cloud.logo}
                alt={cloud.label}
                width={cloud.logo.includes("aws") ? 56 : 40}
                height={cloud.logo.includes("aws") ? 36 : 40}
                style={{ width: "auto" }}
                className={
                  cloud.logo.includes("aws")
                    ? "h-6.5 sm:h-8 w-auto object-contain"
                    : "h-6 sm:h-7.5 w-auto object-contain"
                }
              />
            </div>
          ))}
        </div>

        <p className="text-[15px] min-[390px]:text-[15.5px] sm:text-[17px] text-slate-600 leading-relaxed text-pretty">
          {pageContent?.heroSubtitle ||
            "We run your co-sell, partner and Marketplace work as hands-on operators, to turn your cloud listing into pipeline."}
        </p>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <Link
            href={ctaLink}
            target={ctaExternal ? "_blank" : undefined}
            rel={ctaExternal ? "noopener noreferrer" : undefined}
            className="group inline-flex items-center justify-center gap-2.5 w-full sm:w-auto h-12 px-6 rounded-full text-[14px] sm:text-[14.5px] font-extrabold text-white whitespace-nowrap bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] active:scale-[0.98] transition-transform"
          >
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{pageContent?.heroCtaText || "Book a 30-min Strategy Session"}</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>

          <button
            type="button"
            onClick={openVideo}
            aria-expanded={isPlaying}
            aria-controls={modalId}
            aria-label="Watch executive briefing video"
            className="group inline-flex items-center justify-center gap-2.5 w-full sm:w-auto h-12 px-5 rounded-full border-[1.5px] border-[#008BF8]/30 bg-[#008BF8]/[0.08] text-[#008BF8] shadow-[0_2px_12px_rgba(0,139,248,0.08)] active:scale-[0.98] transition-transform cursor-pointer select-none"
          >
            <span className="flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full bg-white text-[#008BF8] shadow-xs border border-[#008BF8]/20">
              <Play className="h-3 w-3 translate-x-[0.5px] fill-current" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-tight whitespace-nowrap">
              {pageContent?.heroSecondaryCtaText || "Watch Executive Briefing"}
            </span>
          </button>
        </div>
      </div>

      <div className="relative mx-auto mt-5 w-full max-w-2xl flex items-end justify-center pointer-events-none">
        <div
          aria-hidden="true"
          className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[300px] h-[280px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,180,255,0.4)_0%,rgba(0,139,248,0.26)_40%,rgba(250,15,156,0.15)_65%,transparent_80%)] blur-[36px]"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-16 left-1/2 -translate-x-1/2 h-36 w-36 rounded-full bg-sky-200/30 blur-[30px]"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 -translate-x-1/2 h-7 w-[260px] sm:w-[340px] rounded-[100%] bg-gradient-to-r from-transparent via-sky-400/60 via-[#008BF8]/70 to-transparent blur-md"
        />
        <Image
          src={portraitSrc}
          alt="Jen Dawson - Principal Go-To-Market Lead at SaaSNova"
          width={800}
          height={800}
          sizes="(max-width: 640px) 300px, 360px"
          priority
          className="relative h-[290px] min-[390px]:h-[300px] sm:h-[360px] w-auto max-w-full object-contain object-bottom drop-shadow-[0_18px_36px_rgba(15,23,42,0.2)] select-none"
        />
      </div>

      {/* Bottom Horizon Gradient Line */}
      <div
        className="absolute inset-x-0 bottom-0 h-[1.5px] pointer-events-none z-30"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FA0F9C]/50 via-[#008BF8]/60 to-transparent opacity-90" />
      </div>

      {/* Centered 16:9 Executive Briefing Modal */}
      <dialog
        ref={dialogRef}
        id={modalId}
        aria-label="SaaSNova Executive Briefing Video"
        {...({ closedby: "any" } as Record<string, string>)}
        onClick={(e) => {
          if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
            closeVideo();
          }
        }}
        className="sn-modal lg:hidden fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-4 border-0 overflow-hidden"
      >
        <div className="flex h-full w-full items-center justify-center">
          <div
            ref={panelRef}
            className="w-full max-w-xl rounded-3xl bg-[#070D1E] border border-white/15 p-3 shadow-2xl space-y-2.5"
          >
            <div className="flex items-center justify-between px-1.5">
              <span className="text-xs font-bold text-white/90">
                SaaSNova Executive Briefing
              </span>
              <button
                type="button"
                autoFocus
                onClick={closeVideo}
                aria-label="Close video"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black">
              {isPlaying && (
                <iframe
                  src={briefingSrc}
                  title="SaaSNova Executive Briefing"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              )}
            </div>
          </div>
        </div>
      </dialog>
    </section>
  );
}
