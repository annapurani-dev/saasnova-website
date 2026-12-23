"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check } from "lucide-react";
import type { GlobalFooterConfig } from "@/types/admin";
import { DEFAULT_GLOBAL_FOOTER } from "@/lib/adminData";
import { LinkedInLogo, YouTubeLogo } from "@/components/SocialLogos";
import { submitForm } from "@/lib/submitForm";

interface FooterProps {
  footerConfig?: GlobalFooterConfig;
}

export function resolveFooterConfig(footerConfig?: GlobalFooterConfig) {
  const badgeText = footerConfig?.badgeText ?? DEFAULT_GLOBAL_FOOTER.badgeText;
  const tagline = footerConfig?.tagline ?? DEFAULT_GLOBAL_FOOTER.tagline;
  const copyrightText =
    footerConfig?.copyrightText ?? DEFAULT_GLOBAL_FOOTER.copyrightText;
  const linkedinUrl =
    footerConfig?.socialLinks?.linkedin ?? DEFAULT_GLOBAL_FOOTER.socialLinks.linkedin;
  const youtubeUrl =
    footerConfig?.socialLinks?.youtube ?? DEFAULT_GLOBAL_FOOTER.socialLinks.youtube;
  const solutionsHeading =
    footerConfig?.columnHeadings?.solutions ??
    DEFAULT_GLOBAL_FOOTER.columnHeadings?.solutions ??
    "Solutions";
  const companyHeading =
    footerConfig?.columnHeadings?.company ??
    DEFAULT_GLOBAL_FOOTER.columnHeadings?.company ??
    "Company";
  const solutionsLinks =
    footerConfig?.columnLinks?.solutions !== undefined
      ? footerConfig.columnLinks.solutions
      : DEFAULT_GLOBAL_FOOTER.columnLinks.solutions;
  const companyLinks =
    footerConfig?.columnLinks?.company !== undefined
      ? footerConfig.columnLinks.company
      : DEFAULT_GLOBAL_FOOTER.columnLinks.company;
  const legalLinks =
    footerConfig?.columnLinks?.legal !== undefined
      ? footerConfig.columnLinks.legal
      : DEFAULT_GLOBAL_FOOTER.columnLinks.legal;
  const newsletterTitle =
    footerConfig?.newsletterTitle ??
    DEFAULT_GLOBAL_FOOTER.newsletterTitle ??
    "The Nova Brief";
  const newsletterPlaceholder =
    footerConfig?.newsletterPlaceholder ??
    DEFAULT_GLOBAL_FOOTER.newsletterPlaceholder ??
    "Enter work email";
  const newsletterCtaText =
    footerConfig?.newsletterCtaText ??
    DEFAULT_GLOBAL_FOOTER.newsletterCtaText ??
    "Join";
  const contactEmail =
    footerConfig?.contactEmail ?? DEFAULT_GLOBAL_FOOTER.contactEmail;
  const contactPhone =
    footerConfig?.contactPhone ?? DEFAULT_GLOBAL_FOOTER.contactPhone;
  const supportEmail =
    footerConfig?.supportEmail ?? DEFAULT_GLOBAL_FOOTER.supportEmail;
  const logoUrl = footerConfig?.logoUrl || "/logo-white.png";
  const cloudLogos =
    footerConfig?.cloudLogos && footerConfig.cloudLogos.length > 0
      ? footerConfig.cloudLogos
      : [
          { name: "Amazon Web Services (AWS)", src: "/media/logos/cloud/aws.svg" },
          { name: "Microsoft Azure", src: "/media/logos/cloud/microsoft-azure.svg" },
          { name: "Google Cloud Platform (GCP)", src: "/media/logos/cloud/google-cloud.svg" },
        ];

  return {
    badgeText,
    tagline,
    copyrightText,
    linkedinUrl,
    youtubeUrl,
    solutionsHeading,
    companyHeading,
    solutionsLinks,
    companyLinks,
    legalLinks,
    newsletterTitle,
    newsletterPlaceholder,
    newsletterCtaText,
    contactEmail,
    contactPhone,
    supportEmail,
    logoUrl,
    cloudLogos,
  };
}

export function useFooterSubscribe() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || submitting) return;
    setSubmitting(true);
    try {
      const failure = await submitForm("/api/subscribers", {
          email,
          sourcePage: "Footer",
          pageUri: typeof window !== "undefined" ? window.location.href : undefined,
        });
      setError(failure);
      if (!failure) {
        setSubscribed(true);
        setTimeout(() => setSubscribed(false), 4000);
        setEmail("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return { email, setEmail, subscribed, error, handleSubscribe };
}

export default function Footer({ footerConfig }: FooterProps) {
  const {
    badgeText,
    tagline,
    copyrightText,
    linkedinUrl,
    youtubeUrl,
    solutionsHeading,
    companyHeading,
    solutionsLinks,
    companyLinks,
    legalLinks,
    newsletterTitle,
    newsletterPlaceholder,
    newsletterCtaText,
    contactEmail,
    contactPhone,
    supportEmail,
  } = resolveFooterConfig(footerConfig);
  const { email, setEmail, subscribed, error, handleSubscribe } = useFooterSubscribe();

  return (
    <footer className="hidden lg:block relative w-full bg-[#070D1E] overflow-hidden text-slate-300 rounded-none">
      {/* ── SIGNATURE GRADIENT TOP BORDER ACROSS SCREEN ── */}
      <div className="w-full h-[2.5px] bg-gradient-to-r from-[#FA0F9C] via-[#7C3AED] to-[#008BF8]" />

      {/* Subtle ambient luminous glows across dark blue cockpit */}
      <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-[#008BF8]/12 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-[#FA0F9C]/12 blur-[130px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-5">
        {/* ── 4-COLUMN COMPACT BALANCED FOOTER GRID ── */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* ── COLUMN 1: BRAND, CLOUD LOGOS & SOCIAL (lg:col-span-4) ── */}
          <div className="col-span-2 lg:col-span-4 space-y-3">
            <Link href="/" className="inline-flex flex-col gap-1 group">
              <Image
                src={footerConfig?.logoUrl || "/logo-white.png"}
                alt="SaaSNova"
                width={180}
                height={48}
                priority
                className="h-9 sm:h-10 w-auto object-contain transition-transform group-hover:scale-105"
              />
              <span className="text-[9.5px] font-mono tracking-widest text-slate-400 uppercase">
                {badgeText}
              </span>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              {tagline}
            </p>

            {/* Cloud Logos (Direct, Prominent Size, Zero Background / Square / Pill) & Social Links */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <div className="flex items-center gap-3.5">
                {(footerConfig?.cloudLogos && footerConfig.cloudLogos.length > 0
                  ? footerConfig.cloudLogos
                  : [
                      { name: "Amazon Web Services (AWS)", src: "/media/logos/cloud/aws.svg" },
                      { name: "Microsoft Azure", src: "/media/logos/cloud/microsoft-azure.svg" },
                      { name: "Google Cloud Platform (GCP)", src: "/media/logos/cloud/google-cloud.svg" },
                    ]
                ).map((logo, idx) => (
                  <span
                    key={`${logo.name}-${idx}`}
                    title={logo.name}
                    className="inline-flex items-center justify-center opacity-90 hover:opacity-100 transition-all hover:scale-110"
                  >
                    <Image
                      src={logo.src}
                      alt={logo.name}
                      width={logo.src === "/media/logos/cloud/aws.svg" ? 38 : 26}
                      height={logo.src === "/media/logos/cloud/aws.svg" ? 24 : 26}
                      className={
                        logo.src === "/media/logos/cloud/aws.svg"
                          ? "h-5 sm:h-6 w-auto object-contain brightness-0 invert"
                          : "h-5 sm:h-5.5 w-auto object-contain"
                      }
                    />
                  </span>
                ))}
              </div>

              {(linkedinUrl || youtubeUrl) && (
                <>
                  <span className="text-white/20 mx-0.5">|</span>

                  <div className="flex items-center gap-2.5">
                    {linkedinUrl && (
                      <a
                        href={linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center hover:scale-110 transition-transform p-0.5"
                        aria-label="LinkedIn"
                      >
                        <LinkedInLogo className="h-5 w-5 sm:h-[22px] sm:w-[22px]" />
                      </a>
                    )}

                    {youtubeUrl && (
                      <a
                        href={youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center hover:scale-110 transition-transform p-0.5"
                        aria-label="YouTube"
                      >
                        <YouTubeLogo className="h-5 w-7 sm:h-[22px] sm:w-[31px]" />
                      </a>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* ── COLUMN 2: SOLUTIONS (lg:col-span-2) ── */}
          <div className="col-span-1 lg:col-span-2 space-y-2">
            <div className="text-[10.5px] font-mono font-bold tracking-wider text-white uppercase mb-2">
              {solutionsHeading}
            </div>
            <ul className="space-y-1.5 text-xs">
              {solutionsLinks.map((item, idx) => (
                <li key={`sol-${idx}-${item.href}`}>
                  <Link href={item.href || "#"} className="text-slate-400 hover:text-white transition">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── COLUMN 3: COMPANY (lg:col-span-2) ── */}
          <div className="col-span-1 lg:col-span-2 space-y-2">
            <div className="text-[10.5px] font-mono font-bold tracking-wider text-white uppercase mb-2">
              {companyHeading}
            </div>
            <ul className="space-y-1.5 text-xs">
              {companyLinks.map((item, idx) => (
                <li key={`cmp-${idx}-${item.href}`}>
                  <Link href={item.href || "#"} className="text-slate-400 hover:text-white transition">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── COLUMN 4: THE NOVA BRIEF & CONTACT (lg:col-span-4) ── */}
          <div className="col-span-2 lg:col-span-4 space-y-3">
            <div>
              <div className="text-[10.5px] font-mono font-bold tracking-wider uppercase mb-1.5 text-[#FA0F9C]">
                {newsletterTitle}
              </div>
              <form onSubmit={handleSubscribe} className="flex items-center gap-2 max-w-xs">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={newsletterPlaceholder}
                  required
                  className="flex-1 min-w-0 px-3 py-1.5 text-xs rounded-md border border-white/15 bg-white/5 text-white placeholder-slate-400 focus:outline-hidden focus:border-[#FA0F9C] transition-colors"
                />
                <button
                  type="submit"
                  className="bg-[#FA0F9C] hover:bg-[#e00d8c] text-white px-3.5 py-1.5 rounded-md text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
                >
                  {subscribed ? <Check className="w-3.5 h-3.5" /> : newsletterCtaText}
                </button>
              </form>
              {error && (
                <p role="alert" className="text-[10.5px] text-rose-300 font-semibold mt-1">{error}</p>
              )}
              {subscribed && (
                <p className="text-[10.5px] text-emerald-400 font-semibold mt-1">
                  ✓ Subscribed to {newsletterTitle}!
                </p>
              )}
            </div>

            {(contactEmail || contactPhone || supportEmail) && (
              <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-slate-400">
                {contactEmail && (
                  <a href={`mailto:${contactEmail}`} className="hover:text-white transition">
                    {contactEmail}
                  </a>
                )}
                {contactPhone && (
                  <a
                    href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}
                    className="hover:text-white transition"
                  >
                    {contactPhone}
                  </a>
                )}
                {supportEmail && (
                  <a href={`mailto:${supportEmail}`} className="hover:text-white transition">
                    {supportEmail}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── BOTTOM DIVIDER & COMPACT COPYRIGHT STRIP ── */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <p>{copyrightText}</p>
          <div className="flex items-center gap-5 lg:pr-36">
            {legalLinks.map((item, idx) => (
              <Link key={`leg-${idx}-${item.href}`} href={item.href || "#"} className="hover:text-white transition">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
