"use client";

import { Suspense, useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronUp, X } from "lucide-react";
import {
  findVisibleSection,
  normalizeSectionHash,
  scrollToSectionId,
} from "@/lib/scrollNavigation";

interface SectionItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
}

const HOME_SECTIONS: SectionItem[] = [
  {
    id: "hero",
    number: "01",
    title: "Overview",
    subtitle: "Operator-Led Engine",
  },
  {
    id: "trust",
    number: "02",
    title: "Trusted By",
    subtitle: "100+ Leading SaaS ISVs",
  },
  {
    id: "how-we-execute",
    number: "03",
    title: "Execution Engine",
    subtitle: "Activate ➔ Execute ➔ Prove",
  },
  {
    id: "solutions",
    number: "04",
    title: "Solutions Hub",
    subtitle: "Programs, Services & Ops",
  },
  {
    id: "testimonials",
    number: "05",
    title: "Testimonials",
    subtitle: "What Our Clients Say",
  },
  {
    id: "storefront",
    number: "06",
    title: "Storefront",
    subtitle: "AWS Launch Partner",
  },
  {
    id: "contact",
    number: "07",
    title: "Book Strategy",
    subtitle: "30-Min Session",
  },
];

const STOREFRONT_SECTIONS: SectionItem[] = [
  {
    id: "storefront-hero",
    number: "01",
    title: "Storefront Overview",
    subtitle: "AWS Launch Partner",
  },
  {
    id: "partner-ecosystem",
    number: "02",
    title: "Partner Ecosystem",
    subtitle: "100+ Leading SaaS ISVs",
  },
  {
    id: "what-we-helped-build",
    number: "03",
    title: "Storefront Journey",
    subtitle: "What We Helped Build",
  },
  {
    id: "testimonials",
    number: "04",
    title: "Testimonials",
    subtitle: "AWS & ISV Validation",
  },
  {
    id: "storefront-cta",
    number: "05",
    title: "Strategy Session",
    subtitle: "Book Discovery Call",
  },
];

const GROWTH_PROGRAMS_SECTIONS: SectionItem[] = [
  {
    id: "growth-hero",
    number: "01",
    title: "Programs Overview",
    subtitle: "Packaged Cloud GTM",
  },
  {
    id: "program-selection",
    number: "02",
    title: "Programs Suite",
    subtitle: "Ignite, SuperNova & NovaX",
  },
  {
    id: "growth-cta",
    number: "03",
    title: "Strategy Session",
    subtitle: "Book Discovery Call",
  },
];

const FRACTIONAL_SECTIONS: SectionItem[] = [
  {
    id: "services-hero",
    number: "01",
    title: "Services Overview",
    subtitle: "Embedded Operators",
  },
  {
    id: "operator-selection",
    number: "02",
    title: "Services Suite",
    subtitle: "PDMaaS, PMMaaS & PALaaS",
  },
  {
    id: "services-cta",
    number: "03",
    title: "Strategy Session",
    subtitle: "Book Discovery Call",
  },
];

const SYSTEMS_OPS_SECTIONS: SectionItem[] = [
  {
    id: "systems-hero",
    number: "01",
    title: "GTM & Ops Overview",
    subtitle: "Infrastructure & Tooling",
  },
  {
    id: "systems-selection",
    number: "02",
    title: "GTM & Ops Suite",
    subtitle: "PRMaaS & PCMaaS",
  },
  {
    id: "systems-cta",
    number: "03",
    title: "Strategy Session",
    subtitle: "Book Discovery Call",
  },
];

const ABOUT_SECTIONS: SectionItem[] = [
  {
    id: "about-hero",
    number: "01",
    title: "About & Cloud",
    subtitle: "Execution Over Advice",
  },
  {
    id: "journey",
    number: "02",
    title: "The SaaSNova Story",
    subtitle: "How We Started & Scaled",
  },
  {
    id: "founder",
    number: "03",
    title: "CEO & Founder",
    subtitle: "Jen Dawson Story",
  },
  {
    id: "stars",
    number: "04",
    title: "Our Team",
    subtitle: "Operating Bench",
  },
  {
    id: "clients",
    number: "05",
    title: "Our Trusted Clients",
    subtitle: "100+ ISVs Activated",
  },
  {
    id: "philosophy",
    number: "06",
    title: "Our Philosophy",
    subtitle: "Executive Commitment",
  },
];

const CAREERS_SECTIONS: SectionItem[] = [
  {
    id: "careers-hero",
    number: "01",
    title: "Careers",
    subtitle: "Operator Culture",
  },
  {
    id: "open-roles",
    number: "02",
    title: "Open Roles",
    subtitle: "Active Positions",
  },
  {
    id: "open-application",
    number: "03",
    title: "Open Application",
    subtitle: "Join the Team",
  },
];

const CLOUD_MARKETPLACE_SECTIONS: SectionItem[] = [
  {
    id: "cloud-hero",
    number: "01",
    title: "Cloud Overview",
    subtitle: "Amazonians, Microsofties & Googlers",
  },
  {
    id: "cloud-nexus",
    number: "02",
    title: "Co-Sell Nexus",
    subtitle: "AWS, Azure & GCP",
  },
  {
    id: "cloud-cta",
    number: "03",
    title: "Strategy Session",
    subtitle: "Book Discovery Call",
  },
];

const ALLIANCE_SECTIONS: SectionItem[] = [
  {
    id: "alliance-hero",
    number: "01",
    title: "Alliances Overview",
    subtitle: "Tools & Delivery Network",
  },
  {
    id: "strategic-alliances-stage",
    number: "02",
    title: "Strategic Alliances",
    subtitle: "SaaSify, WorkSpan, Pronix & Carahsoft",
  },
  {
    id: "alliance-cta",
    number: "03",
    title: "Partner Application",
    subtitle: "Join Ecosystem",
  },
];

function getSectionsForRoute(
  pathname: string | null,
  partnerView: string | null
): SectionItem[] | null {
  const normalized = pathname ? pathname.replace(/\/+$/, "") || "/" : "/";

  switch (normalized) {
    case "/":
      return HOME_SECTIONS;
    case "/solutions/storefront":
      return STOREFRONT_SECTIONS;
    case "/solutions/growth-programs":
      return GROWTH_PROGRAMS_SECTIONS;
    case "/solutions/fractional-operators":
      return FRACTIONAL_SECTIONS;
    case "/solutions/systems-ops":
      return SYSTEMS_OPS_SECTIONS;
    case "/about":
      return ABOUT_SECTIONS;
    case "/careers":
      return CAREERS_SECTIONS;
    case "/partners":
      return partnerView === "strategic-alliances"
        ? ALLIANCE_SECTIONS
        : CLOUD_MARKETPLACE_SECTIONS;
    default:
      // Omit side nav on pages that don't need it (/resources, /privacy, /terms, /contact, /support, 404, etc.)
      return null;
  }
}

function SectionNavRailContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const partnerView = searchParams.get("view");
  const sheetId = useId();
  const mobilePillRef = useRef<HTMLButtonElement>(null);

  const sections = useMemo(
    () => getSectionsForRoute(pathname, partnerView),
    [pathname, partnerView]
  );

  const [activeId, setActiveId] = useState<string>(() => sections?.[0]?.id || "");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [mobileRightOffset, setMobileRightOffset] = useState<number>(172);

  useEffect(() => {
    setSheetOpen(false);
  }, [pathname, partnerView]);

  useEffect(() => {
    if (!sections || sections.length === 0) return;
    const rawHash = typeof window !== "undefined" ? window.location.hash : "";
    const normalized = rawHash ? normalizeSectionHash(rawHash) : "";
    if (normalized && sections.some((s) => s.id === normalized)) {
      setActiveId(normalized);
    } else {
      setActiveId(sections[0].id);
    }
  }, [sections]);

  useEffect(() => {
    if (!sections || sections.length === 0) return;

    let rafId = 0;

    const handleScrollSpy = () => {
      rafId = 0;
      const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      const headerEl = document.querySelector("header");
      const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 100;
      const viewportMid = scrollY + headerHeight + window.innerHeight * 0.25;

      const visibleSections = sections.filter((sec) => {
        const el = findVisibleSection(sec.id);
        return Boolean(el && el.getClientRects().length > 0);
      });

      if (visibleSections.length === 0) return;

      const atBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && scrollY > 40) {
        setActiveId(visibleSections[visibleSections.length - 1].id);
        return;
      }

      let matched = visibleSections[0].id;
      for (let i = visibleSections.length - 1; i >= 0; i--) {
        const sec = visibleSections[i];
        const el = findVisibleSection(sec.id);
        if (el) {
          const paddingTop = parseFloat(window.getComputedStyle(el).paddingTop) || 0;
          const top = el.getBoundingClientRect().top + scrollY + paddingTop;
          if (viewportMid >= top) {
            matched = sec.id;
            break;
          }
        }
      }
      setActiveId(matched);
    };

    const scheduleSpy = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(handleScrollSpy);
      }
    };

    const handleSectionSync = (e: Event) => {
      const id = (e as CustomEvent<{ id?: string }>).detail?.id;
      if (id && sections.some((s) => s.id === id)) {
        setActiveId(id);
      }
    };

    window.addEventListener("scroll", scheduleSpy, { passive: true });
    window.addEventListener("resize", scheduleSpy, { passive: true });
    window.addEventListener("solution-section-change", handleSectionSync);
    handleScrollSpy();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSpy);
      window.removeEventListener("resize", scheduleSpy);
      window.removeEventListener("solution-section-change", handleSectionSync);
    };
  }, [sections]);

  useEffect(() => {
    const checkDrawer = () => {
      const open = document.body.getAttribute("data-drawer-open") === "true";
      setIsDrawerOpen(open);
      if (open) setSheetOpen(false);
    };
    checkDrawer();
    const observer = new MutationObserver(checkDrawer);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-drawer-open"],
    });
    return () => observer.disconnect();
  }, []);

  // Track ChatbotWidget position and open state so mobile pill sits cleanly right-left of the bot
  useEffect(() => {
    const botAside = document.querySelector<HTMLElement>(
      'aside[aria-label="SaaSNova AI Assistant"]'
    );
    if (!botAside) return;

    const syncBotLayout = () => {
      const dialogOpen = Boolean(
        botAside.querySelector('[role="dialog"][aria-label="Chat with Spark"]')
      );
      setIsChatOpen(dialogOpen);
      if (dialogOpen) setSheetOpen(false);

      if (!dialogOpen) {
        const rect = botAside.getBoundingClientRect();
        if (rect.width > 0) {
          const nextRight = Math.max(88, Math.ceil(window.innerWidth - rect.left + 10));
          setMobileRightOffset(nextRight);
        }
      }
    };

    syncBotLayout();
    const resizeObs = new ResizeObserver(syncBotLayout);
    resizeObs.observe(botAside);
    const mutObs = new MutationObserver(syncBotLayout);
    mutObs.observe(botAside, { childList: true, subtree: true, attributes: true });
    window.addEventListener("resize", syncBotLayout, { passive: true });

    return () => {
      resizeObs.disconnect();
      mutObs.disconnect();
      window.removeEventListener("resize", syncBotLayout);
    };
  }, [pathname]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSheetOpen(false);
        mobilePillRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sheetOpen]);

  if (!sections || sections.length === 0 || isDrawerOpen) return null;

  const activeSection = sections.find((s) => s.id === activeId) || sections[0];

  const scrollTo = (id: string) => {
    scrollToSectionId(id, {
      topIfFirst: true,
      firstSectionId: sections[0]?.id,
      updateHash: true,
      notifySelection: true,
    });
    setActiveId(id);
  };

  return (
    <>
      {/* ── DESKTOP RIGHT-EDGE FLOATING RAIL (>= 1024px) ── */}
      <aside
        aria-label="Section quick navigation"
        className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-50 hidden lg:flex flex-col items-end gap-2.5 select-none pointer-events-auto transition-opacity duration-200"
      >
        <div className="flex flex-col items-center gap-2 py-3 px-1.5 rounded-full bg-white/80 backdrop-blur-md border border-slate-200/70 shadow-[0_4px_24px_rgba(15,23,42,0.08)]">
          {sections.map((sec) => {
            const isActive = activeId === sec.id;

            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollTo(sec.id)}
                aria-label={`Jump to section ${sec.number}: ${sec.title} — ${sec.subtitle}`}
                aria-current={isActive ? "location" : undefined}
                className="relative flex items-center justify-center w-8 h-8 rounded-full group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008BF8]"
              >
                <span
                  aria-hidden="true"
                  className="absolute right-9 flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-[0_10px_25px_rgba(15,23,42,0.14)] opacity-0 -translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 ease-out z-50"
                >
                  <span className="font-mono text-[10px] font-black text-slate-400">
                    {sec.number}
                  </span>
                  <span className="h-3 w-[1px] bg-slate-200" />
                  <span className="flex flex-col text-left pr-1">
                    <span className="text-xs font-bold text-slate-800 leading-tight whitespace-nowrap">
                      {sec.title}
                    </span>
                    <span className="text-[10px] font-medium text-slate-500 whitespace-nowrap">
                      {sec.subtitle}
                    </span>
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className={`rounded-full transition-all duration-300 ease-out ${
                    isActive
                      ? "w-2 h-7 bg-gradient-to-b from-[#FA0F9C] via-[#c026d3] to-[#008BF8] shadow-[0_0_14px_rgba(250,15,156,0.55)] scale-105"
                      : "w-1.5 h-4.5 bg-slate-300/85 group-hover:bg-slate-500 group-hover:h-6 group-focus-visible:bg-slate-500 group-focus-visible:h-6"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </aside>

      {/* ── MOBILE FLOATING SECTION PILL (RIGHT-LEFT OF BOT WIDGET, < 1024px) ── */}
      {!isChatOpen && (
        <aside
          aria-label="Section quick navigation"
          style={{
            right: `${mobileRightOffset}px`,
            maxWidth: `calc(100vw - ${mobileRightOffset + 12}px)`,
          }}
          className="lg:hidden fixed bottom-5 sm:bottom-6 z-40 select-none"
        >
          <button
            ref={mobilePillRef}
            type="button"
            onClick={() => setSheetOpen((prev) => !prev)}
            aria-expanded={sheetOpen}
            aria-controls={sheetId}
            aria-label={`Current section ${activeSection.number}: ${activeSection.title}. Open section navigator`}
            className="flex items-center gap-2 max-w-full rounded-full bg-white/95 backdrop-blur-xl border border-slate-200/90 pl-2 pr-3 py-2 shadow-[0_10px_28px_rgba(15,23,42,0.14),0_2px_8px_rgba(0,139,248,0.1)] active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008BF8]"
          >
            <span className="inline-flex h-5.5 min-w-[24px] shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#FA0F9C] to-[#008BF8] px-1.5 font-mono text-[10px] font-black text-white shadow-2xs">
              {activeSection.number}
            </span>
            <span className="truncate text-xs font-bold text-slate-800">
              {activeSection.title}
            </span>
            <ChevronUp
              className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 ${
                sheetOpen ? "rotate-180 text-[#008BF8]" : ""
              }`}
              aria-hidden="true"
            />
          </button>
        </aside>
      )}

      {/* ── MOBILE SECTION BOTTOM SHEET ── */}
      {sheetOpen && !isChatOpen && (
        <div
          id={sheetId}
          role="dialog"
          aria-modal="true"
          aria-label="Jump to page section"
          className="lg:hidden fixed inset-0 z-[90] flex flex-col justify-end"
        >
          <div
            aria-hidden="true"
            onClick={() => setSheetOpen(false)}
            className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px] touch-none"
          />

          <div className="relative z-10 rounded-t-[28px] border-t border-slate-200/90 bg-white/98 backdrop-blur-xl px-4 pt-3 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] shadow-[0_-20px_50px_rgba(15,23,42,0.18)] animate-rise">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300" aria-hidden="true" />

            <div className="flex items-center justify-between px-2 pb-2.5 border-b border-slate-100">
              <div>
                <p className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-slate-400">
                  On this page
                </p>
                <p className="text-sm font-black text-slate-900">Jump to section</p>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Close section navigator"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Page sections" className="mt-2.5 max-h-[55vh] overflow-y-auto space-y-1.5 pb-1">
              {sections.map((sec) => {
                const isActive = activeId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setSheetOpen(false);
                      scrollTo(sec.id);
                    }}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-left border transition-colors cursor-pointer ${
                      isActive
                        ? "border-[#008BF8]/35 bg-gradient-to-r from-[#008BF8]/[0.08] via-[#008BF8]/[0.04] to-[#FA0F9C]/[0.06]"
                        : "border-transparent bg-slate-50/70 hover:bg-slate-100/80"
                    }`}
                  >
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-mono text-[11px] font-black ${
                        isActive
                          ? "bg-gradient-to-br from-[#FA0F9C] to-[#008BF8] text-white shadow-2xs"
                          : "bg-white text-slate-500 border border-slate-200"
                      }`}
                    >
                      {sec.number}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[13.5px] font-bold leading-tight ${
                          isActive ? "text-[#008BF8]" : "text-slate-900"
                        }`}
                      >
                        {sec.title}
                      </span>
                      <span className="block text-[11.5px] text-slate-500 truncate mt-0.5">
                        {sec.subtitle}
                      </span>
                    </span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-[#FA0F9C] to-[#008BF8]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

export default function SectionNavRail() {
  return (
    <Suspense fallback={null}>
      <SectionNavRailContent />
    </Suspense>
  );
}
