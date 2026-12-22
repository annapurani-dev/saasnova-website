"use client";

import Link from "next/link";
import Image from "next/image";
import { Check } from "lucide-react";
import type { GlobalFooterConfig } from "@/types/admin";
import { resolveFooterConfig, useFooterSubscribe } from "@/components/Footer";

export default function FooterMobile({ footerConfig }: { footerConfig?: GlobalFooterConfig }) {
  const f = resolveFooterConfig(footerConfig);
  const { email, setEmail, subscribed, handleSubscribe } = useFooterSubscribe();

  return (
    <footer className="lg:hidden relative w-full bg-[#070D1E] overflow-hidden text-slate-300">
      <div className="w-full h-[2.5px] bg-gradient-to-r from-[#FA0F9C] via-[#7C3AED] to-[#008BF8]" />
      <div className="pointer-events-none absolute -top-24 left-0 w-72 h-72 rounded-full bg-[#008BF8]/12 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-24 right-0 w-72 h-72 rounded-full bg-[#FA0F9C]/12 blur-[110px]" />

      <div className="relative z-10 px-5 pt-6 pb-16 space-y-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <Link href="/" className="inline-flex flex-col gap-0.5">
              <Image src={f.logoUrl} alt="SaaSNova" width={180} height={48} className="h-8 w-auto object-contain" />
              <span className="text-[9px] font-mono tracking-widest text-slate-400 uppercase">{f.badgeText}</span>
            </Link>
            {(f.linkedinUrl || f.youtubeUrl) && (
              <div className="flex items-center -mr-2">
                {f.linkedinUrl && (
                  <a
                    href={f.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="inline-flex h-9 w-9 items-center justify-center text-[#0A66C2]"
                  >
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  </a>
                )}
                {f.youtubeUrl && (
                  <a
                    href={f.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="inline-flex h-9 w-9 items-center justify-center text-[#FF0000]"
                  >
                    <svg width="20" height="15" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M21.582 6.186c-.23-.86-.908-1.538-1.768-1.768C18.254 4 12 4 12 4s-6.254 0-7.814.418c-.86.23-1.538.908-1.768 1.768C2 7.746 2 12 2 12s0 4.254.418 5.814c.23.86.908 1.538 1.768 1.768 1.56.418 7.814.418 7.814.418s6.254 0 7.814-.418c.86-.23 1.538-.908 1.768-1.768C22 16.254 22 12 22 12s0-4.254-.418-5.814zM9.996 15.005l.005-6 5.207 3.005-5.212 2.995z" />
                    </svg>
                  </a>
                )}
              </div>
            )}
          </div>
          <p className="text-[12.5px] text-slate-400 leading-snug">{f.tagline}</p>
          <div className="flex flex-wrap items-center gap-3.5">
            <div className="flex items-center gap-3.5">
              {f.cloudLogos.map((logo, idx) => (
                <span key={`${logo.name}-${idx}`} title={logo.name} className="inline-flex items-center opacity-90">
                  <Image
                    src={logo.src}
                    alt={logo.name}
                    width={logo.src === "/media/logos/cloud/aws.svg" ? 38 : 26}
                    height={logo.src === "/media/logos/cloud/aws.svg" ? 24 : 26}
                    className={
                      logo.src === "/media/logos/cloud/aws.svg"
                        ? "h-5 w-auto object-contain brightness-0 invert"
                        : "h-[18px] w-auto object-contain"
                    }
                  />
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 pt-4 border-t border-white/10">
          {[
            { heading: f.solutionsHeading, links: f.solutionsLinks, key: "sol" },
            { heading: f.companyHeading, links: f.companyLinks, key: "cmp" },
          ].map((col) => (
            <div key={col.key}>
              <div className="text-[10.5px] font-mono font-bold tracking-wider text-white uppercase mb-1">
                {col.heading}
              </div>
              <ul>
                {col.links.map((item, idx) => (
                  <li key={`${col.key}-${idx}-${item.href}`}>
                    <Link href={item.href || "#"} className="block py-1 text-[13px] leading-5 text-slate-400 active:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="text-[10.5px] font-mono font-bold tracking-wider uppercase text-[#FA0F9C]">
            {f.newsletterTitle}
          </div>
          <form onSubmit={handleSubscribe} className="flex items-center gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={f.newsletterPlaceholder}
              required
              className="flex-1 min-w-0 h-10 px-3.5 text-[15px] rounded-lg border border-white/15 bg-white/5 text-white placeholder-slate-400 focus:outline-hidden focus:border-[#FA0F9C]"
            />
            <button
              type="submit"
              className="h-10 bg-[#FA0F9C] text-white px-5 rounded-lg text-sm font-bold shrink-0"
            >
              {subscribed ? <Check className="w-4 h-4" /> : f.newsletterCtaText}
            </button>
          </form>
          {subscribed && (
            <p className="text-[11px] text-emerald-400 font-semibold">✓ Subscribed to {f.newsletterTitle}!</p>
          )}
          {(f.contactEmail || f.contactPhone || f.supportEmail) && (
            <div className="flex flex-wrap items-center gap-x-1.5 text-[11.5px] text-slate-400">
              {f.contactEmail && (
                <a href={`mailto:${f.contactEmail}`} className="py-0.5 active:text-white">
                  {f.contactEmail}
                </a>
              )}
              {f.contactEmail && f.contactPhone && <span className="text-white/20">·</span>}
              {f.contactPhone && (
                <a href={`tel:${f.contactPhone.replace(/[^+\d]/g, "")}`} className="py-0.5 active:text-white">
                  {f.contactPhone}
                </a>
              )}
              {(f.contactEmail || f.contactPhone) && f.supportEmail && <span className="text-white/20">·</span>}
              {f.supportEmail && (
                <a href={`mailto:${f.supportEmail}`} className="py-0.5 active:text-white">
                  {f.supportEmail}
                </a>
              )}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-white/10 space-y-2 text-[11.5px] text-slate-400">
          <div className="flex items-center justify-between gap-4">
            {f.legalLinks.map((item, idx) => (
              <Link key={`leg-${idx}-${item.href}`} href={item.href || "#"} className="py-1 active:text-white">
                {item.label}
              </Link>
            ))}
          </div>
          <p className="text-center">{f.copyrightText}</p>
        </div>
      </div>
    </footer>
  );
}
