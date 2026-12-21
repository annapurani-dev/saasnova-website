"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronDown,
  ArrowRight,
  Rocket,
  Layers,
  Store,
  Briefcase,
  Settings,
  Headphones,
  Cloud,
  type LucideIcon,
} from "lucide-react";

import type {
  AnnouncementStripConfig,
  GlobalHeaderConfig,
} from "@/types/admin";
import AnnouncementBannerCarousel from "@/components/AnnouncementBannerCarousel";
import MobileNavbar from "@/components/mobile/MobileNavbar";
import {
  TOGGLE_ONLY_NAV_IDS,
  isExternalHref,
  isNavItemActive,
  resolveNavLinks,
} from "@/lib/navLinks";

const ACTIVE_PILL =
  "bg-gradient-to-b from-white to-slate-50 border border-slate-200/80 shadow-[0_2px_0_#cbd5e1,0_4px_10px_rgba(0,139,248,0.18),inset_0_1px_0_#fff] -translate-y-[1px]";

const DROPDOWN_ICONS: Record<string, LucideIcon[]> = {
  solutions: [Store, Rocket, Briefcase, Settings],
  partners: [Cloud, Layers],
};

interface NavbarProps {
  announcementConfig?: AnnouncementStripConfig;
  headerConfig?: GlobalHeaderConfig;
}

export default function Navbar({
  announcementConfig,
  headerConfig,
}: NavbarProps) {
  const pathname = usePathname();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";
  const navLinks = resolveNavLinks(headerConfig);

  const visibleAnnouncements = (() => {
    if (!announcementConfig?.enabled) return [];
    if (Array.isArray(announcementConfig.items) && announcementConfig.items.length > 0) {
      return announcementConfig.items
        .filter((item) => item.enabled)
        .map((item) => ({
          id: item.id,
          badge: item.badge,
          text: item.text,
          linkText: item.linkText,
          linkUrl: item.linkUrl,
          openInNewTab: item.openInNewTab ?? true,
        }));
    }
    return [
      {
        id: "ann-primary",
        badge: announcementConfig.badge,
        text: announcementConfig.text,
        linkText: announcementConfig.linkText,
        linkUrl: announcementConfig.linkUrl,
        openInNewTab: true,
      },
    ];
  })();
  const ctaText = headerConfig?.ctaButtonText || "Book Strategy Call";
  const ctaUrl = headerConfig?.ctaButtonUrl || "/contact";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════
          1. TOP ANNOUNCEMENT STRIP (ONLY ON HOMEPAGE — AUTO-SLIDES IF MULTIPLE)
         ══════════════════════════════════════════════════════════════ */}
      {isHome && visibleAnnouncements.length > 0 && (
        <div className="relative w-full border-b z-40 transition-colors border-slate-200/80 bg-white/95 backdrop-blur-md">
          <AnnouncementBannerCarousel items={visibleAnnouncements} interactiveLinks />
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          2. MOBILE & TABLET-PORTRAIT (< 1024px) NAVBAR
         ══════════════════════════════════════════════════════════════ */}
      <MobileNavbar headerConfig={headerConfig} />

      {/* ══════════════════════════════════════════════════════════════
          3. DESKTOP (1024px+) 3D FLOATING STADIUM GLASS NAVBAR
         ══════════════════════════════════════════════════════════════ */}
      <header className="hidden lg:block sticky top-3 left-0 right-0 z-50 transition-all duration-300 px-6 lg:px-8 pointer-events-none">
        <div
          className={`relative max-w-6xl mx-auto transition-all duration-300 rounded-full px-4 sm:px-6 lg:px-7 pointer-events-auto border border-slate-200/90 border-t-white bg-gradient-to-b from-white via-[#fafbff] to-[#edf3fa] backdrop-blur-2xl shadow-[inset_0_2px_1px_rgba(255,255,255,1),0_1px_0_#e2e8f0,0_2px_0_#d4dde9,0_3px_0_#c4d0e0,0_4px_0_#b1c0d5,0_5px_0_#9eafc9,0_16px_36px_-6px_rgba(15,23,42,0.22),0_26px_52px_-12px_rgba(0,139,248,0.14)] ${
            scrolled ? "py-2" : "py-2.5"
          }`}
        >
          {/* Subtle prismatic top/bottom rim highlight */}
          <div className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#FA0F9C]/40 via-[#7C3AED]/35 via-[#008BF8]/40 to-transparent" />

          <div className="flex items-center justify-between">
            {/* ── LOGO (OFFICIAL saasnova.ai BRAND LOGO) ── */}
            <Link href="/" className="shrink-0 flex items-center">
              <Image
                src={headerConfig?.logoUrl || "/logo-color.png"}
                alt="SaaSNova"
                width={155}
                height={42}
                priority
                className="h-7 sm:h-8 lg:h-8.5 w-auto object-contain"
              />
            </Link>

            {/* ── DESKTOP NAVIGATION PILL (3D RECESSED SOFT SKY-BLUE WELL) ── */}
            <nav className="hidden lg:flex items-center gap-0.5 bg-[#e6f0fe] border border-sky-200/75 rounded-full px-3 py-1.5 shadow-[inset_0_2px_6px_rgba(15,23,42,0.08),0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md">
              {navLinks.map((link) => {
                const active = isNavItemActive(pathname, link);
                const children = link.children ?? [];

                if (children.length === 0) {
                  const external = isExternalHref(link.href);
                  return (
                    <Link
                      key={link.id}
                      href={link.href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-full transition-all ${
                        active
                          ? `text-[#008BF8] font-bold ${ACTIVE_PILL}`
                          : `${link.id === "home" ? "font-bold" : "font-semibold"} text-slate-700 hover:text-slate-900 hover:bg-white/60`
                      }`}
                    >
                      {link.id === "support" && (
                        <Headphones className="w-3.5 h-3.5 text-[#008BF8] shrink-0" />
                      )}
                      <span>{link.label}</span>
                    </Link>
                  );
                }

                const open = activeDropdown === link.id;
                const triggerClass = `flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                  active || (open && !TOGGLE_ONLY_NAV_IDS.has(link.id))
                    ? `text-[#008BF8] font-bold ${ACTIVE_PILL}`
                    : open
                    ? "text-[#008BF8] bg-white/70"
                    : "text-slate-700 hover:text-slate-900 hover:bg-white/60"
                }`;
                const chevron = (
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${
                      open ? "rotate-180 text-[#008BF8]" : "text-slate-400"
                    }`}
                  />
                );
                const icons = DROPDOWN_ICONS[link.id] ?? [];

                return (
                  <div
                    key={link.id}
                    className="relative"
                    onMouseEnter={() => setActiveDropdown(link.id)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    {TOGGLE_ONLY_NAV_IDS.has(link.id) || !link.href ? (
                      <button
                        type="button"
                        onClick={() => setActiveDropdown(open ? null : link.id)}
                        className={triggerClass}
                      >
                        {link.label}
                        {chevron}
                      </button>
                    ) : (
                      <Link
                        href={link.href}
                        onClick={() => setActiveDropdown(null)}
                        className={triggerClass}
                      >
                        {link.label}
                        {chevron}
                      </Link>
                    )}

                    {open && (
                      <div className="absolute left-0 top-full pt-2 w-[280px] animate-in fade-in slide-in-from-top-1 duration-150 z-50">
                        <div className="card-3d-master rounded-[22px] p-2 space-y-1">
                          {children.map((child, idx) => {
                            const Icon = icons[idx] ?? Layers;
                            const external = isExternalHref(child.href);
                            return (
                              <Link
                                key={`${child.href}-${idx}`}
                                href={child.href}
                                target={external ? "_blank" : undefined}
                                rel={external ? "noopener noreferrer" : undefined}
                                onClick={() => setActiveDropdown(null)}
                                className="group flex items-center gap-3 p-2.5 rounded-xl hover:bg-sky-50/70 border border-transparent hover:border-sky-200/80 transition-all cursor-pointer"
                              >
                                <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#008BF8] border border-sky-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                  <Icon className="w-4.5 h-4.5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="font-bold text-[13px] text-slate-900 group-hover:text-[#008BF8] transition-colors leading-tight">
                                    {child.label}
                                  </div>
                                  {child.description && (
                                    <div className="text-[11.5px] text-slate-500 font-medium leading-tight mt-1">
                                      {child.description}
                                    </div>
                                  )}
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* ── GET STARTED 3D TACTILE CTA BUTTON ── */}
            <div className="hidden lg:flex items-center">
              <Link
                href={ctaUrl}
                target={isExternalHref(ctaUrl) ? "_blank" : undefined}
                rel={isExternalHref(ctaUrl) ? "noopener noreferrer" : undefined}
                className="btn-gradient btn-3d inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-white text-xs font-extrabold cursor-pointer"
              >
                <span>{ctaText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
