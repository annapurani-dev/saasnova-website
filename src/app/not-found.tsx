import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  Handshake,
  Home,
  LifeBuoy,
  Rocket,
  Store,
  Users,
} from "lucide-react";
import { CALENDLY_BASE_URL } from "@/lib/calendly";

export const metadata: Metadata = {
  title: "Page not found | SaaSNova",
  description: "The page you were looking for has moved or no longer exists.",
};

const DESTINATIONS = [
  {
    href: "/solutions",
    icon: Compass,
    title: "Solutions",
    description: "How we take ISVs from listing to co-sell pipeline.",
  },
  {
    href: "/solutions/growth-programs",
    icon: Rocket,
    title: "Growth Programs",
    description: "Ignite, SuperNova and NovaX sprints.",
  },
  {
    href: "/solutions/storefront",
    icon: Store,
    title: "Marketplace Storefront",
    description: "Launch and optimize your AWS Marketplace listing.",
  },
  {
    href: "/resources",
    icon: BookOpen,
    title: "Resources & Media",
    description: "The Jen GTM Show, Nova Brief and playbooks.",
  },
  {
    href: "/partners",
    icon: Handshake,
    title: "Partners",
    description: "Our cloud and alliance ecosystem.",
  },
  {
    href: "/about",
    icon: Users,
    title: "About SaaSNova",
    description: "The operator-led team behind the engine.",
  },
];

const bookingUrl = `${CALENDLY_BASE_URL}?utm_source=website&utm_medium=404&utm_campaign=page-not-found`;

export default function NotFound() {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[420px] w-full max-w-5xl -translate-x-1/2 bg-gradient-to-b from-[#008BF8]/[0.12] via-[#FA0F9C]/[0.06] to-transparent blur-3xl"
      />

      <div className="mx-auto max-w-5xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#008BF8]/20 bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#008BF8] shadow-sm backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FA0F9C]" />
            Error 404
          </span>

          <p
            aria-hidden="true"
            className="mt-5 select-none bg-gradient-to-r from-[#008BF8] via-[#6C4BF4] to-[#FA0F9C] bg-clip-text text-[96px] font-black leading-none tracking-tighter text-transparent sm:text-[140px] lg:text-[168px]"
          >
            404
          </p>

          <h1 className="mx-auto mt-3 max-w-2xl text-2xl font-black leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-[40px]">
            This page took a different route to market.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base lg:text-[17px]">
            The link may be outdated or the page has moved. Let&apos;s get you back on track, or skip ahead and talk
            to our team about your cloud GTM.
          </p>

          <div className="mx-auto mt-7 flex max-w-md flex-col items-stretch justify-center gap-3.5 sm:flex-row sm:items-center">
            <Link
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] px-6 text-sm font-extrabold text-white shadow-[0_4px_18px_rgba(250,15,156,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_26px_rgba(250,15,156,0.45)] active:scale-[0.98] sm:h-[50px] sm:w-auto sm:text-[15px]"
            >
              <Calendar className="h-4 w-4 shrink-0" />
              Book a strategy call
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/"
              className="inline-flex h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-[#008BF8]/30 bg-white px-5 text-sm font-bold text-[#008BF8] shadow-[0_2px_10px_rgba(0,139,248,0.08)] transition-all hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-[0_4px_16px_rgba(0,139,248,0.18)] active:scale-[0.98] sm:h-[50px] sm:w-auto sm:text-[15px]"
            >
              <Home className="h-4 w-4 shrink-0" />
              Back to home
            </Link>
          </div>
        </div>

        <div className="mt-14 sm:mt-16">
          <h2 className="text-center text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
            Popular destinations
          </h2>
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DESTINATIONS.map(({ href, icon: Icon, title, description }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex h-full items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white/85 p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)] backdrop-blur transition-all hover:-translate-y-0.5 hover:border-[#008BF8]/40 hover:shadow-[0_8px_24px_rgba(0,139,248,0.12)]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#008BF8]/12 to-[#FA0F9C]/10 text-[#008BF8]">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 text-sm font-bold text-slate-900">
                      {title}
                      <ArrowRight className="h-3.5 w-3.5 -translate-x-1 text-[#008BF8] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-slate-500">{description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-10 flex flex-wrap items-center justify-center gap-1.5 text-center text-[13px] text-slate-500">
          <LifeBuoy className="h-3.5 w-3.5 text-slate-400" />
          Already a client and need help?
          <Link href="/support" className="font-semibold text-[#008BF8] hover:underline">
            Visit support
          </Link>
          <span className="text-slate-300">·</span>
          Found a broken link?
          <Link href="/contact" className="font-semibold text-[#008BF8] hover:underline">
            Let us know
          </Link>
        </p>
      </div>
    </section>
  );
}
