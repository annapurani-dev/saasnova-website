"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ExternalLink,
  Calendar,
  Clock,
  Radio,
  FileCheck2,
  CheckCircle2,
  ArrowRight,
  Handshake,
  Mail,
  X,
} from "lucide-react";
import { PartnerDossier } from "./partnersData";

const CALENDLY_URL =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws?month=2026-03";

interface AllianceEmbeddedDossierProps {
  partner: PartnerDossier;
  onClose?: () => void;
}

export default function AllianceEmbeddedDossier({
  partner,
  onClose,
}: AllianceEmbeddedDossierProps) {
  return (
    <div className="relative w-full rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.07)] p-6 sm:p-10 lg:p-12 overflow-hidden transition-opacity duration-200">
      
      {/* Ambient Top Decorative Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[260px] bg-gradient-to-b from-[#008BF8]/[0.08] via-[#FA0F9C]/[0.04] to-transparent blur-3xl -z-10"
      />

      {/* Top Header Row with Minimalist X Close Button */}
      {onClose && (
        <div className="flex justify-end -mb-2 sm:-mb-3">
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/90 text-slate-500 hover:text-slate-900 transition-colors flex items-center justify-center cursor-pointer select-none"
            aria-label="Close"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-10 sm:space-y-12">

        {/* 1. STRATEGIC ALLIANCE MASTHEAD (AUTHENTIC VERIFIED DOSSIER) */}
        <div className="space-y-4 text-center">
          
          {/* Duo-Brand Clean Logos */}
          <div className="flex items-center justify-center gap-6 sm:gap-8 py-1">
            <Image
              src="/logo-color.png"
              alt="SaaSNova"
              width={150}
              height={48}
              className="h-8 sm:h-10 w-auto object-contain"
            />
            <span className="text-slate-300 font-light text-2xl sm:text-3xl select-none">×</span>
            <Image
              src={partner.logo}
              alt={partner.name}
              width={140}
              height={48}
              className="h-8 sm:h-10 w-auto object-contain"
            />
          </div>

          {/* Dossier Title with Signature Black Differentiator Lines */}
          <div className="border-t-[2.5px] border-b-[2.5px] border-slate-950 py-3.5 sm:py-4 my-3 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 tracking-tight font-serif">
              {partner.drawerTitle || `${partner.name} Strategic Alliance`}
            </h2>
          </div>

          {/* Strategic Purpose Subtitle */}
          {partner.drawerSubtitle && (
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal">
              {partner.drawerSubtitle}
            </p>
          )}

          {/* Direct Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href={partner.primaryCtaUrl || CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3.5 rounded-full font-extrabold text-sm text-white bg-[#FA0F9C] hover:bg-[#E60085] shadow-[0_4px_18px_rgba(250,15,156,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer select-none active:scale-[0.98]"
            >
              <span>{partner.primaryCtaLabel || "Book a 30-min Execution Strategy Session"}</span>
            </Link>

            {partner.partnerWebsiteUrl && (
              <Link
                href={partner.partnerWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-full font-bold text-sm text-slate-800 bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs transition-colors flex items-center justify-center gap-2 cursor-pointer select-none"
              >
                <span>{partner.partnerWebsiteLabel || `Visit ${partner.name}`}</span>
              </Link>
            )}
          </div>
        </div>

        {/* 2. WHAT ISVs GET (UNBOXED EDITORIAL LEAD) */}
        {partner.whatIsvsGetTitle && (
          <div className="border-t border-slate-200/80 pt-8 sm:pt-10 space-y-3">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#008BF8]">
              What ISVs Get
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
              {partner.whatIsvsGetTitle}
            </h3>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed font-normal">
              {partner.whatIsvsGetDescription}
            </p>
            {partner.id === "saasify" && (
              <p className="text-xs text-slate-400 italic pt-1">
                — Manesh Raveendran, CEO &amp; Founder, SaaSify
              </p>
            )}
          </div>
        )}

        {/* 3. WHY TOGETHER PILLARS (UNBOXED 3-COLUMN STRIP) */}
        {partner.whyTogetherPillars && (
          <div className="border-t border-slate-200/80 pt-8 sm:pt-10 space-y-6">
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                {partner.whyTogetherHeading || "Why Together"}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                {partner.whyTogetherSubheading}
              </h3>
              {partner.whyTogetherDescription && (
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-2xl">
                  {partner.whyTogetherDescription}
                </p>
              )}
            </div>

            {/* Hairline 3-Column Strip (Zero Nested Gray Boxes) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/90 py-3 border-y border-slate-200/80">
              {partner.whyTogetherPillars.map((p, idx) => (
                <div key={idx} className="px-4 sm:px-6 py-4 sm:py-2 space-y-1.5">
                  <div className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
                    {p.title}
                  </div>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                    {p.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. PARTNERSHIP VIDEO EMBED (Workspan / Pronix) */}
        {partner.videoEmbedUrl && (
          <div className="border-t border-slate-200/80 pt-8 sm:pt-10 space-y-5">
            <div className="text-center space-y-1.5 max-w-xl mx-auto">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#008BF8]">
                Partnership in Action
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                {partner.partnershipActionTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {partner.partnershipActionDescription}
              </p>
            </div>
            <div className="rounded-2xl overflow-hidden aspect-video border border-slate-200/90 shadow-md max-w-3xl mx-auto">
              <iframe
                src={partner.videoEmbedUrl}
                title={partner.partnershipActionTitle || "Partnership Video"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
            {partner.videoCaption && (
              <p className="text-center text-xs text-slate-400">
                {partner.videoCaption}
              </p>
            )}
          </div>
        )}

        {/* 5. ANNOUNCED JOINT STARTER BUNDLE (SaaSify) */}
        {partner.announcedBundle && (
          <div className="border-t border-slate-200/80 pt-8 sm:pt-10 space-y-5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="px-3.5 py-1 rounded-full text-[10.5px] font-mono font-bold uppercase tracking-wider bg-sky-50 text-[#008BF8] border border-sky-200 shadow-2xs">
                {partner.announcedBundle.badge}
              </span>
              <Link
                href={partner.announcedBundle.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#008BF8] hover:text-sky-700 underline underline-offset-4"
              >
                <span>{partner.announcedBundle.linkLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                {partner.announcedBundle.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {partner.announcedBundle.description}
              </p>
            </div>

            {/* Deliverables as Typographic Checklist with Brand Bullets */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                {partner.announcedBundle.deliverablesTitle}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {partner.announcedBundle.deliverables.map((d, i) => (
                  <div key={i} className="space-y-1">
                    <div className="text-xs sm:text-[13px] font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] shrink-0" />
                      <span>{d.title}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed font-normal pl-3.5">
                      {d.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 6. IN THE NEWS · PRESS RELEASE */}
        {partner.pressRelease && (
          <div className="border-t border-slate-200/80 pt-8 sm:pt-10 space-y-3">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#FA0F9C]" />
              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold uppercase tracking-wider bg-pink-50 text-[#FA0F9C] border border-pink-100">
                {partner.pressRelease.badge}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
              {partner.pressRelease.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              {partner.pressRelease.description}
            </p>
            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-mono">
                Official Joint Statement
              </span>
              <Link
                href={partner.pressRelease.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FA0F9C] hover:underline"
              >
                <span>{partner.pressRelease.linkLabel || "Read Full Wire Release"}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* 7. ADVISORY (Pronix) - STRICT BRAND COLORS (NO AMBER/ORANGE) */}
        {partner.urgentAdvisory && (
          <div className="border-t border-slate-200/80 pt-8 sm:pt-10 space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#008BF8]" />
              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold uppercase tracking-wider bg-sky-50 text-[#008BF8] border border-sky-200/80 font-bold">
                {partner.urgentAdvisory.badge}
              </span>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                {partner.urgentAdvisory.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {partner.urgentAdvisory.description}
              </p>
            </div>
            <div className="py-2 space-y-2">
              <div className="text-xs sm:text-[13px] font-bold text-slate-900">
                {partner.urgentAdvisory.checklistTitle}
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {partner.urgentAdvisory.checklistItems.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] mt-1.5 shrink-0" />
                    <span className="leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-500 italic">
                {partner.urgentAdvisory.closingNote}
              </span>
              <Link
                href={partner.urgentAdvisory.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#008BF8] hover:bg-[#0077D6] shadow-xs transition-colors shrink-0"
              >
                <span>{partner.urgentAdvisory.ctaText}</span>
                <Calendar className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* 8. STOREFRONT FEATURE & PUBLIC SECTOR (Carahsoft) - STRICT BRAND COLORS (NO RED/ROSE) */}
        {partner.storefrontFeature && (
          <div className="border-t border-slate-200/80 pt-8 sm:pt-10 space-y-4">
            <span className="px-3 py-1 rounded-full text-[10.5px] font-mono font-bold uppercase tracking-wider bg-pink-50 text-[#FA0F9C] border border-pink-200 shadow-2xs">
              {partner.storefrontFeature.badge}
            </span>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
              {partner.storefrontFeature.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              {partner.storefrontFeature.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
              {partner.storefrontFeature.bullets.map((b, i) => (
                <div key={i} className="flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-[#FA0F9C] shrink-0" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 9. EXECUTIVE QUOTE (Carahsoft Adam Mahn) */}
        {partner.quote && (
          <div className="border-t border-slate-200/80 pt-8 sm:pt-10 space-y-4">
            <p className="text-base sm:text-lg text-slate-700 italic leading-relaxed font-serif">
              &ldquo;{partner.quote.text}&rdquo;
            </p>
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-pink-50 text-[#FA0F9C] font-black text-xs flex items-center justify-center shrink-0 border border-pink-200">
                {partner.quote.author
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-slate-900">
                  {partner.quote.author}
                </div>
                <div className="text-[11.5px] sm:text-xs text-slate-500 font-medium">
                  {partner.quote.role} · {partner.quote.company}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 10. PUBLIC SECTOR CONTRACT VEHICLES (Carahsoft) - UNBOXED PILL ROW */}
        {partner.vehicles && (
          <div className="border-t border-slate-200/80 pt-8 sm:pt-10 space-y-3">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#FA0F9C]" />
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                Pre-Competed Contract Vehicles Available
              </h4>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              {partner.vehicles.map((v, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-4 py-2 rounded-full text-xs font-bold bg-pink-50 text-[#FA0F9C] border border-pink-200/80 shadow-2xs"
                >
                  ✓ {v}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 11. CLOSING CALL TO ACTION (UNIFIED BRAND ACTION) */}
        <div className="border-t border-slate-200/80 pt-10 sm:pt-12 text-center space-y-5">
          <div className="space-y-2 max-w-xl mx-auto">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Ready to Activate with {partner.name}?
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              {partner.closingPitch ||
                `Schedule a 30-minute joint execution session to review technical architecture, package deliverables, and cloud marketplace co-sell timelines.`}
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md mx-auto">
            <Link
              href={partner.primaryCtaUrl || CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-2 rounded-full px-6 h-[48px] sm:h-[50px] text-sm sm:text-[15px] font-extrabold text-white whitespace-nowrap cursor-pointer bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_8px_26px_rgba(250,15,156,0.45)] hover:-translate-y-0.5 active:scale-[0.98] transition-all w-full sm:w-auto"
            >
              <Calendar className="h-4 w-4 shrink-0" />
              <span>{partner.primaryCtaLabel || "Book a 30-min Execution Strategy Session"}</span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>

            {partner.partnerWebsiteUrl && (
              <Link
                href={partner.partnerWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-[#008BF8]/30 bg-white hover:bg-slate-50 px-5 h-[48px] sm:h-[50px] text-sm sm:text-[15px] font-bold text-[#008BF8] whitespace-nowrap shadow-[0_2px_10px_rgba(0,139,248,0.08)] hover:shadow-[0_4px_16px_rgba(0,139,248,0.18)] hover:-translate-y-0.5 active:scale-[0.98] transition-all w-full sm:w-auto"
              >
                <span>{partner.partnerWebsiteLabel || `Visit ${partner.name}`}</span>
                <ExternalLink className="h-4 w-4 text-[#008BF8] shrink-0" />
              </Link>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
