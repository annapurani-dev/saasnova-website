"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import type { GlobalHeaderConfig } from "@/types/admin";
import {
  TOGGLE_ONLY_NAV_IDS,
  isExternalHref,
  isNavHrefActive,
  isNavItemActive,
  resolveNavLinks,
} from "@/lib/navLinks";

interface MobileNavbarProps {
  headerConfig?: GlobalHeaderConfig;
}

/**
 * Dedicated mobile & tablet-portrait (< 1024px) floating capsule header
 * paired with a pre-mounted GPU-composited right-side slide drawer.
 */
export default function MobileNavbar({ headerConfig }: MobileNavbarProps) {
  const pathname = usePathname();
  const drawerId = useId();
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [scrolled, setScrolled] = useState(false);

  const logoUrl = headerConfig?.logoUrl || "/logo-color.png";
  const ctaText = headerConfig?.ctaButtonText || "Book Strategy Call";
  const ctaUrl = headerConfig?.ctaButtonUrl || "/contact";
  const navLinks = useMemo(() => resolveNavLinks(headerConfig), [headerConfig]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openDrawer = useCallback(() => {
    setOpenGroups(
      Object.fromEntries(
        navLinks
          .filter((l) => l.children?.length)
          .map((l) => [l.id, isNavItemActive(pathname, l)])
      )
    );
    setDrawerOpen(true);
  }, [pathname, navLinks]);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  // Close on Escape key
  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        menuBtnRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  // Close automatically on route transitions
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);


  const rowClass = (active: boolean) =>
    `w-full flex items-center justify-between px-4 py-3 rounded-2xl border text-sm font-bold transition-colors ${
      active
        ? "border-[#008BF8]/45 bg-sky-50/85 text-[#008BF8]"
        : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50"
    }`;

  return (
    <>
      <header className="lg:hidden sticky top-2.5 left-0 right-0 z-40 px-3 sm:px-6 pointer-events-none">
        <div
          className={`relative mx-auto max-w-2xl rounded-full px-4 sm:px-5 pointer-events-auto border border-slate-200/90 bg-white/92 backdrop-blur-xl transition-all duration-200 ${
            scrolled
              ? "py-1.5 shadow-[0_12px_30px_-8px_rgba(15,23,42,0.18),0_2px_8px_rgba(0,139,248,0.1)]"
              : "py-2 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.13),0_1px_4px_rgba(15,23,42,0.05)]"
          }`}
        >
          {/* Subtle brand prism rim */}
          <div className="pointer-events-none absolute inset-x-8 bottom-0 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#FA0F9C]/40 via-[#7C3AED]/30 via-[#008BF8]/40 to-transparent" />

          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="shrink-0 flex items-center pl-0.5">
              <Image
                src={logoUrl}
                alt="SaaSNova"
                width={155}
                height={42}
                priority
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </Link>

            <button
              ref={menuBtnRef}
              type="button"
              onClick={openDrawer}
              aria-expanded={drawerOpen}
              aria-controls={drawerId}
              aria-label="Open navigation menu"
              className="w-9 h-9 rounded-full bg-sky-50/90 hover:bg-sky-100 text-slate-800 border border-sky-200/80 flex items-center justify-center shadow-2xs active:scale-95 transition-transform cursor-pointer"
            >
              <Menu className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Pre-mounted Right-Side Slide Drawer (pure transform + opacity, zero layout jump) */}
      <div
        id={drawerId}
        role="dialog"
        aria-modal={drawerOpen ? "true" : undefined}
        aria-hidden={!drawerOpen}
        aria-label="Mobile navigation menu"
        inert={!drawerOpen}
        className={`lg:hidden fixed inset-0 z-[100] overflow-hidden ${
          drawerOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {/* Backdrop scrim */}
        <div
          aria-hidden="true"
          onClick={closeDrawer}
          className={`absolute inset-0 bg-slate-950/40 touch-none overscroll-none transition-opacity duration-300 ease-out motion-reduce:transition-none ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Sliding right drawer panel */}
        <div
          className={`absolute inset-y-0 right-0 flex w-[min(22.5rem,88vw)] flex-col bg-white border-l border-slate-200/90 rounded-l-[28px] shadow-xl will-change-transform transform-gpu transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-3.5 border-b border-slate-100 shrink-0">
            <Link href="/" onClick={closeDrawer} className="flex items-center">
              <Image
                src={logoUrl}
                alt="SaaSNova"
                width={132}
                height={36}
                priority
                className="h-6.5 w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close menu"
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Full-Width Vertical Navigation List (exact web order, no icons) */}
          <nav
            aria-label="Mobile links"
            className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-2"
          >
            {navLinks.map((link) => {
              const children = link.children ?? [];
              if (children.length === 0) {
                const external = isExternalHref(link.href);
                return (
                  <Link
                    key={link.id}
                    href={link.href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    onClick={closeDrawer}
                    className={rowClass(isNavHrefActive(pathname, link.href))}
                  >
                    <span>{link.label}</span>
                  </Link>
                );
              }

              const open = Boolean(openGroups[link.id]);
              const highlightChildren = !TOGGLE_ONLY_NAV_IDS.has(link.id);
              return (
                <div
                  key={link.id}
                  className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() =>
                      setOpenGroups((prev) => ({ ...prev, [link.id]: !prev[link.id] }))
                    }
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-sm font-bold transition-colors cursor-pointer ${
                      isNavItemActive(pathname, link) || open
                        ? "bg-sky-50/75 text-[#008BF8]"
                        : "text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                        open ? "rotate-180 text-[#008BF8]" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] duration-250 ease-out motion-reduce:transition-none ${
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-2.5 pb-2.5 pt-1.5 space-y-1 border-t border-slate-100 bg-slate-50/60">
                        {children.map((item, idx) => {
                          const active = highlightChildren && isNavHrefActive(pathname, item.href);
                          const external = isExternalHref(item.href);
                          return (
                            <Link
                              key={`${item.href}-${idx}`}
                              href={item.href}
                              target={external ? "_blank" : undefined}
                              rel={external ? "noopener noreferrer" : undefined}
                              onClick={closeDrawer}
                              className={`block px-3 py-2.5 rounded-xl border transition-colors ${
                                active
                                  ? "border-[#008BF8]/45 bg-sky-50/90"
                                  : "border-transparent bg-white hover:border-sky-200 hover:bg-sky-50/40"
                              }`}
                            >
                              <span
                                className={`block text-[13px] font-bold leading-tight ${
                                  active ? "text-[#008BF8]" : "text-slate-900"
                                }`}
                              >
                                {item.label}
                              </span>
                              {item.description && (
                                <span className="block text-[11.5px] text-slate-500 leading-snug mt-0.5 truncate">
                                  {item.description}
                                </span>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Drawer Footer CTA */}
          <div className="px-4 pt-3 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] border-t border-slate-100 bg-white shrink-0">
            <Link
              href={ctaUrl}
              target={ctaUrl.startsWith("http") ? "_blank" : undefined}
              rel={ctaUrl.startsWith("http") ? "noopener noreferrer" : undefined}
              onClick={closeDrawer}
              className="btn-gradient flex items-center justify-center gap-2 w-full py-3.5 rounded-full text-white text-sm font-extrabold shadow-md"
            >
              <span>{ctaText}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
