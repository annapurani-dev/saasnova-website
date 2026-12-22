"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, FileText } from "lucide-react";

type TocItem = { id: string; title: string };

function TocList({
  items,
  activeId,
  onSelect,
}: {
  items: TocItem[];
  activeId: string;
  onSelect?: () => void;
}) {
  return (
    <ol className="space-y-0.5">
      {items.map((item, index) => {
        const active = item.id === activeId;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={onSelect}
              aria-current={active ? "location" : undefined}
              className={`relative flex gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] leading-snug transition-colors ${
                active
                  ? "bg-[#008BF8]/[0.08] font-semibold text-[#008BF8]"
                  : "text-slate-600 hover:bg-[#008BF8]/[0.05] hover:text-[#008BF8]"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-gradient-to-b from-[#008BF8] to-[#FA0F9C]"
                />
              )}
              <span
                className={`w-5 shrink-0 font-mono text-[11px] font-bold leading-[18px] ${
                  active ? "text-[#008BF8]" : "text-slate-400"
                }`}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              {item.title}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export default function LegalToc({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const mobileRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    const update = () => {
      const offset = 160;
      let current = sections[0]?.id ?? "";
      for (const section of sections) {
        if (section.getBoundingClientRect().top - offset <= 0) current = section.id;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && sections.length) current = sections[sections.length - 1].id;
      setActiveId(current);
    };

    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  const activeIndex = items.findIndex((item) => item.id === activeId);
  const activeTitle = items[activeIndex]?.title;

  return (
    <>
      <details
        ref={mobileRef}
        className="group rounded-2xl border border-slate-200/80 bg-white/95 shadow-[0_4px_18px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
          <span className="flex min-w-0 items-center gap-2">
            <FileText className="h-4 w-4 shrink-0 text-[#008BF8]" />
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                On this page
              </span>
              <span className="block truncate text-sm font-bold text-slate-900">
                {activeIndex >= 0 ? `${activeIndex + 1}. ${activeTitle}` : "Jump to a section"}
              </span>
            </span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
        </summary>
        <div className="max-h-[55vh] overflow-y-auto border-t border-slate-100 p-2">
          <TocList
            items={items}
            activeId={activeId}
            onSelect={() => mobileRef.current?.removeAttribute("open")}
          />
        </div>
      </details>

      <nav
        aria-label="On this page"
        className="hidden max-h-[calc(100vh-10rem)] overflow-y-auto rounded-2xl border border-slate-200/80 bg-white/90 p-3 shadow-[0_2px_12px_rgba(15,23,42,0.04)] backdrop-blur lg:block"
      >
        <p className="px-2.5 pb-2 pt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
          On this page
        </p>
        <TocList items={items} activeId={activeId} />
      </nav>
    </>
  );
}
