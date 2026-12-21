"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

interface ClientLogoItem {
  name: string;
  src: string;
}

interface ClientLogosSectionProps {
  logos: ClientLogoItem[];
  headline?: string;
}

export default function ClientLogosSection({
  logos,
  headline = "Trusted by 100+ SaaS ISVs Scaling with Hyperscalers",
}: ClientLogosSectionProps) {
  const repeatedLogos = [...logos, ...logos, ...logos, ...logos];
  const containerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const offsetRef = useRef(0);
  const isHoveredRef = useRef(false);

  useEffect(() => {
    if (!logos.length) return;
    let animationFrameId: number;
    const ITEM_WIDTH = 260;
    const LOOP_WIDTH = logos.length * ITEM_WIDTH;
    const BASE_SPEED = 0.75;

    const updateMarquee = () => {
      const container = containerRef.current;
      if (!container) return;

      if (!isHoveredRef.current) {
        offsetRef.current += BASE_SPEED;
        if (offsetRef.current >= LOOP_WIDTH) {
          offsetRef.current -= LOOP_WIDTH;
        }
      }

      itemsRef.current.forEach((el, index) => {
        if (!el) return;
        const x = index * ITEM_WIDTH - offsetRef.current;
        el.style.transform = `translate3d(${x}px, -50%, 0)`;
        el.style.opacity = "1";
      });

      animationFrameId = requestAnimationFrame(updateMarquee);
    };

    animationFrameId = requestAnimationFrame(updateMarquee);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [logos.length]);

  return (
    <div className="relative max-w-7xl mx-auto w-full select-none space-y-3 sm:space-y-3.5">
      {/* ── Solid Premium Authority Headline with Sleek Wings (No Distracting Gradient) ── */}
      <div className="flex items-center justify-center gap-3 sm:gap-5 px-4 text-center">
        <div className="h-px w-8 sm:w-20 bg-gradient-to-r from-transparent via-slate-300 to-slate-400" />
        <h2 className="text-xs sm:text-sm lg:text-[15px] font-bold uppercase tracking-[0.16em] text-slate-800 font-display">
          {headline}
        </h2>
        <div className="h-px w-8 sm:w-20 bg-gradient-to-l from-transparent via-slate-300 to-slate-400" />
      </div>

      {/* ── Logo Marquee (Direct Logos, Zero Background / Square / Pill) ── */}
      <div
        className="relative flex items-center overflow-hidden py-2 sm:py-3 px-2"
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
      >
        {/* Soft edge gradient fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 sm:w-28 bg-gradient-to-r from-[#F0F7FE]/90 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 sm:w-28 bg-gradient-to-l from-[#F0F7FE]/90 to-transparent" />

        <div ref={containerRef} className="relative h-16 sm:h-20 w-full overflow-hidden select-none">
          {repeatedLogos.map((client, idx) => (
            <div
              key={`logo-${client.name}-${idx}`}
              ref={(el) => {
                itemsRef.current[idx] = el;
              }}
              style={{
                position: "absolute",
                top: "50%",
                left: 0,
                width: 230,
                willChange: "transform, opacity",
              }}
              className="flex items-center justify-center"
            >
              {/* Bare Logo Placement (High-Visibility Sizing, No Box, No Pill, No Background) */}
              <div className="flex h-14 sm:h-16 w-[190px] sm:w-[220px] items-center justify-center transition-all hover:scale-110">
                <Image
                  src={client.src}
                  alt={client.name}
                  width={180}
                  height={48}
                  style={{ width: "auto", height: "auto" }}
                  className={`object-contain transition-transform ${
                    client.name === "Arctic Wolf"
                      ? "max-h-11 sm:max-h-13 scale-110"
                      : client.name === "Postman"
                      ? "max-h-8 sm:max-h-9"
                      : "max-h-9 sm:max-h-11 max-w-[90%]"
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
