import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";

export const GLASS_HERO_STYLE: CSSProperties = {
  background:
    "linear-gradient(135deg, #BAE6FD 0%, #CEEAFE 30%, #E2F2FE 60%, #EDF6FE 85%, #F2F8FE 100%)",
  boxShadow:
    "0 24px 50px -15px rgba(15, 23, 42, 0.18), 0 12px 28px -10px rgba(0, 139, 248, 0.22), 0 4px 12px rgba(15, 23, 42, 0.06), inset 0 2px 1px rgba(255, 255, 255, 0.95), inset 0 -2px 3px rgba(0, 139, 248, 0.12)",
};

export const PINK_PILL_BUTTON =
  "group inline-flex items-center justify-center gap-2 rounded-full px-6 h-[48px] text-sm font-extrabold text-white whitespace-nowrap bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] active:scale-[0.98] transition-all w-full";

export const OUTLINE_PILL_BUTTON =
  "group inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-[#008BF8]/30 bg-white px-5 h-[48px] text-sm font-bold text-[#008BF8] whitespace-nowrap shadow-[0_2px_10px_rgba(0,139,248,0.08)] active:scale-[0.98] transition-all w-full";

export const MOBILE_INPUT =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 shadow-[inset_0_1px_2px_rgba(15,23,42,0.06),0_2px_0_#cbd5e1] focus:outline-none focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/20 transition-all";

export const MOBILE_LABEL =
  "block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5";

export const MOBILE_SUBMIT =
  "w-full h-[52px] rounded-xl inline-flex items-center justify-center gap-2 text-[15px] font-extrabold text-white bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] active:scale-[0.98] transition-all disabled:opacity-60";

export function HorizonLine({
  position = "bottom",
  tone = "pink",
}: {
  position?: "top" | "bottom";
  tone?: "pink" | "blue";
}) {
  const via =
    tone === "pink"
      ? "via-[#FA0F9C]/50 via-[#008BF8]/60"
      : "via-[#008BF8]/50 via-[#008BF8]/30";
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-x-0 ${position === "top" ? "top-0" : "bottom-0"} h-[1.5px] pointer-events-none z-20`}
    >
      <div className={`absolute inset-0 bg-gradient-to-r from-transparent ${via} to-transparent opacity-90`} />
    </div>
  );
}

export function MobileEyebrow({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 border border-sky-300/80 text-[10.5px] font-mono font-bold uppercase tracking-wider text-slate-800 shadow-sm">
      {icon ?? <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8]" />}
      <span>{children}</span>
    </div>
  );
}

/** Glass hero card used across the inner pages, sized for phone. */
export function MobileGlassHero({
  id,
  eyebrow,
  eyebrowIcon,
  title,
  subtitle,
  align = "center",
  children,
}: {
  id: string;
  eyebrow?: ReactNode;
  eyebrowIcon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "left";
  children?: ReactNode;
}) {
  const isLeft = align === "left";
  return (
    <section id={id} className="relative px-4 pt-5 pb-8 overflow-hidden select-none scroll-mt-24">
      <div
        style={GLASS_HERO_STYLE}
        className={`relative overflow-hidden ${
          isLeft
            ? "rounded-tl-[44px] rounded-br-[44px] text-left"
            : "rounded-tl-[56px] rounded-br-[56px] text-center"
        } rounded-tr-[20px] rounded-bl-[20px] px-5 py-12`}
      >
        <div className="pointer-events-none absolute -top-16 left-1/4 w-[300px] h-[180px] rounded-full bg-white/60 blur-[60px]" />
        <div className="pointer-events-none absolute bottom-0 left-0 w-[260px] h-[200px] rounded-full bg-[#008BF8]/20 blur-[80px]" />
        <div className={`relative z-10 space-y-3.5 ${isLeft ? "" : "mx-auto"}`}>
          {eyebrow ? <MobileEyebrow icon={eyebrowIcon}>{eyebrow}</MobileEyebrow> : null}
          <h1 className="text-[28px] font-black tracking-tight text-slate-900 leading-[1.14]">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-[15px] text-slate-700 leading-relaxed font-normal">{subtitle}</p>
          ) : null}
          {children}
        </div>
      </div>
      <HorizonLine />
    </section>
  );
}

/** Blue-ringed 3D platform shell from the web cards (team, clients, roles). */
export function MobilePlatform({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className="p-[1.5px] rounded-[1.75rem] bg-gradient-to-r from-[#008BF8] via-sky-400 to-[#008BF8] shadow-[0_18px_50px_rgba(0,139,248,0.16),0_4px_0_#cbd5e1]">
      <div
        className={`relative rounded-[calc(1.75rem-1.5px)] bg-gradient-to-b from-[#EDF5FE] via-[#E4F0FD] to-[#EDF5FE] p-3 overflow-hidden border-t-2 border-white/80 ${className}`}
      >
        <div className="pointer-events-none absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent" />
        {children}
      </div>
    </div>
  );
}

export function MobileSectionHeader({
  title,
  subtitle,
  dark = false,
  center = false,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <div className={`space-y-2.5 ${center ? "text-center" : "text-left"}`}>
      <h2
        className={`text-[26px] font-black tracking-tight leading-[1.16] ${dark ? "text-white" : "text-slate-900"}`}
      >
        {title}
      </h2>
      {subtitle ? (
        <p className={`text-sm font-medium leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

/** Light CTA band (`bg-[#F0F7FF]`, sky top border) shared by FinalCTA and page CTAs. */
export function MobileCtaBand({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <section
      id={id}
      className="relative w-full bg-[#F0F7FF] border-t-2 border-sky-200/90 overflow-hidden select-none scroll-mt-24"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-transparent via-[#008BF8]/80 via-[#FA0F9C]/80 to-transparent" />
      <div className="relative z-10 px-5 py-10 text-center">{children}</div>
    </section>
  );
}

export interface MobileCtaLink {
  href: string;
  text: ReactNode;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  newTab?: boolean;
}

/** Closing CTA used by the solution and partner pages: headline, subtitle, two buttons, email · phone. */
export function MobileClosingCta({
  id,
  headline,
  subtitle,
  primary,
  secondary,
  email,
  phone,
}: {
  id?: string;
  headline: ReactNode;
  subtitle?: ReactNode;
  primary: MobileCtaLink;
  secondary: MobileCtaLink;
  email: string;
  phone: string;
}) {
  const external = (link: MobileCtaLink) =>
    link.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {};

  return (
    <MobileCtaBand id={id}>
      <h2 className="text-2xl font-black tracking-tight text-slate-900 leading-[1.18] mb-3">{headline}</h2>
      {subtitle ? <p className="text-sm text-slate-600 leading-relaxed mb-7">{subtitle}</p> : null}
      <div className="flex flex-col gap-3 mb-5">
        <Link href={primary.href} {...external(primary)} className={PINK_PILL_BUTTON}>
          {primary.leadingIcon}
          <span>{primary.text}</span>
          {primary.trailingIcon}
        </Link>
        <Link href={secondary.href} {...external(secondary)} className={OUTLINE_PILL_BUTTON}>
          {secondary.leadingIcon}
          <span>{secondary.text}</span>
          {secondary.trailingIcon}
        </Link>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-slate-500 pt-3 border-t border-sky-200/80 max-w-sm mx-auto">
        <Link href={`mailto:${email}`} className="hover:text-[#008BF8] hover:underline">
          {email}
        </Link>
        <span className="text-slate-300">·</span>
        <Link href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="hover:text-[#008BF8] hover:underline">
          {phone}
        </Link>
      </div>
    </MobileCtaBand>
  );
}
