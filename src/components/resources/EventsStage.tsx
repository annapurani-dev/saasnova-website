"use client";

import React from "react";
import Link from "next/link";
import { Clock, MapPin, ArrowRight } from "lucide-react";
import type { EventItem } from "./resourcesData";
import { DEFAULT_CHANNEL_COPY, type ResourceChannelCopy } from "./channelCopy";

interface EventsStageProps {
  events: EventItem[];
  copy?: ResourceChannelCopy;
}

export default function EventsStage({ events, copy }: EventsStageProps) {
  const upcomingEvent = events.find((e) => e.isUpcoming) || events[0];
  const pastEvents = events.filter((e) => !e.isUpcoming);

  if (!upcomingEvent) {
    return (
      <div className="max-w-5xl mx-auto rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-14 text-center text-sm font-semibold text-slate-500">
        New events and summits are being scheduled. Check back soon.
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* ── 1. CLEAN STREAMLINED UTILITY BAR ── */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/80 max-w-5xl mx-auto">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
            {copy?.headline ?? DEFAULT_CHANNEL_COPY["events"].headline}
          </h2>
          <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-pink-50 text-[#FA0F9C] border border-pink-200/80 flex items-center gap-1.5 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FA0F9C] animate-pulse" />
            <span>{copy?.eyebrow ?? DEFAULT_CHANNEL_COPY["events"].eyebrow}</span>
          </span>
        </div>
      </div>

      {/* ── 2. UPCOMING EVENT: THE EXECUTIVE VIP TICKET PASS ── */}
      <div className="max-w-5xl mx-auto space-y-3">
        <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
          Upcoming
        </h3>

        {/* Boarding Pass Plinth in Accent Blue with Perforated Stub & Notches */}
        <div className="relative rounded-3xl bg-gradient-to-br from-[#E8F4FD] via-[#F2F8FE] to-[#DDF0FD] border-2 border-[#BAE6FD] shadow-[0_20px_50px_-15px_rgba(0,139,248,0.2)] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            
            {/* Left 8 Cols: Pass Body & Venue Photo */}
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3.5">
                {/* Brand Pink Location Pill */}
                {upcomingEvent.location && (
                  <div>
                    <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#FA0F9C] text-white shadow-2xs">
                      {upcomingEvent.location}
                    </span>
                  </div>
                )}

                {/* Event Title */}
                <h4 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                  {upcomingEvent.title}
                </h4>

                {/* Description */}
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {upcomingEvent.description}
                </p>
              </div>

              {/* Atmospheric Venue Photo */}
              <div className="relative w-full h-44 sm:h-52 rounded-2xl overflow-hidden bg-slate-900 border border-sky-200/90 shadow-inner">
                <img
                  src={upcomingEvent.image || "/images/rpm-italian-las-vegas.jpg"}
                  alt={upcomingEvent.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Right 4 Cols: Perforated VIP Ticket Stub with Ticket Notches */}
            <div className="lg:col-span-4 bg-white/95 border-t lg:border-t-0 lg:border-l-2 lg:border-dashed border-sky-300/80 p-6 sm:p-7 flex flex-col justify-between space-y-6 relative select-none">
              {/* Top & Bottom Ticket Notch Cutouts (Desktop: vertical seam; Mobile: horizontal seam) */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute -top-3.5 -left-3.5 w-7 h-7 rounded-full bg-white border border-[#BAE6FD] shadow-inner z-10"
              />
              <div
                aria-hidden="true"
                className="hidden lg:block absolute -bottom-3.5 -left-3.5 w-7 h-7 rounded-full bg-white border border-[#BAE6FD] shadow-inner z-10"
              />
              <div
                aria-hidden="true"
                className="lg:hidden absolute -top-3.5 -left-3.5 w-7 h-7 rounded-full bg-white border border-[#BAE6FD] shadow-inner z-10"
              />
              <div
                aria-hidden="true"
                className="lg:hidden absolute -top-3.5 -right-3.5 w-7 h-7 rounded-full bg-white border border-[#BAE6FD] shadow-inner z-10"
              />

              <div className="space-y-4">
                <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#FA0F9C] border-b border-slate-200/90 pb-2.5">
                  VIP Pass
                </div>

                {/* Authentic Metadata List */}
                <ul className="space-y-2.5 text-xs sm:text-[13px] font-semibold text-slate-800">
                  {upcomingEvent.date && (
                    <li className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#008BF8] shrink-0" />
                      <span>{upcomingEvent.date}</span>
                    </li>
                  )}
                  {(upcomingEvent.venue || upcomingEvent.location) && (
                    <li className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#FA0F9C] shrink-0 mt-0.5" />
                      <span>{upcomingEvent.venue || upcomingEvent.location}</span>
                    </li>
                  )}
                </ul>
              </div>

              {/* Action Button: Signature Brand Pink */}
              <div className="pt-2">
                <Link
                  href={
                    upcomingEvent.rsvpUrl ||
                    "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws?month=2026-03"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-6 rounded-full font-bold text-xs sm:text-sm !text-white bg-[#FA0F9C] hover:bg-[#d80884] shadow-[0_6px_20px_rgba(250,15,156,0.38)] hover:shadow-[0_8px_24px_rgba(250,15,156,0.5)] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <span>{upcomingEvent.ctaText || "Request Your Spot"}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── 3. RECENT: THE FIELD BADGE DOSSIERS ── */}
      <div className="max-w-5xl mx-auto space-y-3 pt-2">
        <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
          Recent
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {pastEvents.map((pe) => {
            return (
              <div
                key={pe.id}
                className="group relative bg-white rounded-3xl border-2 border-slate-200/90 hover:border-sky-300 shadow-[0_4px_20px_rgba(15,23,42,0.05)] hover:shadow-[0_12px_32px_rgba(0,139,248,0.12)] transition-all duration-300 p-6 sm:p-7 flex flex-col justify-between overflow-hidden"
              >
                {/* Lanyard Top Slot Hole Cutout (Conference Attendee Badge Detail) */}
                <div
                  aria-hidden="true"
                  className="w-14 h-2.5 rounded-full bg-slate-200 border border-slate-300 mx-auto -mt-2 mb-4 shadow-inner group-hover:bg-sky-200 transition-colors"
                />

                <div className="space-y-3">
                  {/* Outline Pill */}
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold border border-slate-300 text-slate-700 bg-white shadow-2xs">
                      {pe.tag || pe.date || "Recent"}
                    </span>
                  </div>

                  {/* Title */}
                  <h4 className="text-xl font-black text-slate-900 leading-snug tracking-tight">
                    {pe.title}
                  </h4>

                  {(() => {
                    const meta = [pe.tag ? pe.date : "", pe.location]
                      .filter((v) => v && v.trim())
                      .join(" · ");
                    return meta ? (
                      <p className="text-[11px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
                        {meta}
                      </p>
                    ) : null;
                  })()}

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                    {pe.description}
                  </p>
                </div>

                {pe.externalLink ? (
                  <div className="pt-4 border-t border-slate-100 mt-4">
                    <Link
                      href={pe.externalLink}
                      target={pe.externalLink.startsWith("http") ? "_blank" : undefined}
                      rel={pe.externalLink.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="text-xs sm:text-[13px] font-bold text-[#008BF8] hover:text-[#0070c7] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <span>{pe.ctaText || "Learn more"}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}