"use client";

import Image from "next/image";
import ScrollReveal from "@/components/ScrollReveal";
import type { AboutClientsData } from "@/types/about";

export default function AboutClientsSection({
  data,
}: {
  data?: AboutClientsData | null;
}) {
  if (!data) return null;

  return (
    <section
      id="clients"
      data-nav-title="Our Trusted Clients"
      data-nav-subtitle="100+ ISVs Activated"
      className="relative px-4 sm:px-6 lg:px-8 py-20 bg-transparent border-b border-slate-200/60 scroll-mt-24 select-none overflow-hidden"
    >
      <div className="pointer-events-none absolute -top-40 left-1/4 w-[540px] h-[540px] rounded-full bg-[#008BF8]/6 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 w-[540px] h-[540px] rounded-full bg-[#FA0F9C]/6 blur-[140px]" />

      <ScrollReveal once={true} variant="up" className="mx-auto max-w-7xl w-full relative z-10 space-y-10">
        <div className="space-y-3 max-w-3xl">
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-slate-900 tracking-tight leading-[1.14]">
            {data.headline}
          </h2>

          <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
            {data.subtitle}
          </p>
        </div>

        <div className="p-[1.5px] rounded-[2.25rem] sm:rounded-[2.5rem] bg-gradient-to-r from-[#008BF8] via-sky-400 to-[#008BF8] shadow-[0_24px_70px_rgba(0,139,248,0.16),0_4px_0_#cbd5e1]">
          <div className="relative rounded-[calc(2.25rem-1.5px)] sm:rounded-[calc(2.5rem-1.5px)] bg-gradient-to-b from-[#EDF5FE] via-[#E4F0FD] to-[#EDF5FE] p-4 sm:p-6 lg:p-8 overflow-hidden border-t-2 border-white space-y-6">
            <div className="pointer-events-none absolute top-0 inset-x-12 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent" />

            <div className="rounded-[1.75rem] bg-white/40 p-4 sm:p-6 border border-sky-100/60">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6 items-center">
                {data.items.map((client) => (
                  <div
                    key={client.name}
                    className="h-[84px] sm:h-[96px] flex items-center justify-center p-2 transition-transform duration-200 hover:scale-110 group cursor-default"
                  >
                    {client.logoSrc ? (
                      <Image
                        src={client.logoSrc}
                        alt={client.name}
                        width={180}
                        height={60}
                        priority={true}
                        className={`${client.logoClass || "h-10 sm:h-12 w-auto max-w-[160px]"} object-contain transition-transform duration-300`}
                      />
                    ) : (
                      <span className="font-display font-black text-sm sm:text-base tracking-tight text-slate-800 group-hover:text-[#008BF8] transition-colors text-center">
                        {client.name}
                      </span>
                    )}
                  </div>
                ))}

                <div className="h-[84px] sm:h-[96px] flex flex-col items-center justify-center p-2 text-center group cursor-default">
                  <span className="text-base sm:text-lg font-black tracking-tight text-slate-900 leading-none">
                    {data.moreBadgeTitle}
                  </span>
                  <span className="mt-1 text-[8.5px] font-mono font-bold tracking-widest text-[#008BF8] uppercase">
                    {data.moreBadgeSubtitle}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200/80 grid grid-cols-2 lg:grid-cols-4 gap-4 text-center">
              {data.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    {stat.value}
                  </p>
                  <p className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
