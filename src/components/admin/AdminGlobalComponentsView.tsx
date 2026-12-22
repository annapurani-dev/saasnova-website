"use client";

import React from "react";
import {
  Bell,
  Image as ImageIcon,
  PanelBottom,
  Save,
  ArrowRight,
  Plus,
  Trash2,
} from "lucide-react";
import {
  AnnouncementStripConfig,
  GlobalHeaderConfig,
  GlobalFooterConfig,
} from "@/types/admin";
import { DEFAULT_GLOBAL_FOOTER } from "@/lib/adminData";

// ═════════════════════════════════════════════════════════════════════
// 1. HOMEPAGE ANNOUNCEMENT STRIP VIEW
// ═════════════════════════════════════════════════════════════════════
interface AdminAnnouncementViewProps {
  config: AnnouncementStripConfig;
  onChange: (updater: (prev: AnnouncementStripConfig) => AnnouncementStripConfig) => void;
  onSave: () => void;
  hideHeader?: boolean;
}

export function AdminAnnouncementView({
  config,
  onChange,
  onSave,
  hideHeader = false,
}: AdminAnnouncementViewProps) {
  const handleUpdate = <K extends keyof AnnouncementStripConfig>(
    field: K,
    value: AnnouncementStripConfig[K]
  ) => {
    onChange((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-5">
      {/* Action Header */}
      {!hideHeader && (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl bg-white border border-slate-200/85">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#008BF8] flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Homepage Announcement Strip
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Configure the prominent top announcement banner displayed exclusively on the SaaSNova homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center justify-center gap-2 h-10 px-4.5 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold shadow-[0_2px_8px_rgba(0,139,248,0.25)] transition cursor-pointer self-start sm:self-center whitespace-nowrap shrink-0"
        >
          <Save className="w-4 h-4 shrink-0" />
          <span>Save Changes</span>
        </button>
      </div>
      )}

      {/* Live Interactive Preview Card */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Live Banner Preview (Top of Homepage)
          </span>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              config.enabled
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {config.enabled ? "Active on Homepage" : "Currently Hidden"}
          </span>
        </div>

        {config.enabled ? (
          <div className="w-full border py-2.5 px-4 rounded-xl transition-colors border-slate-200 bg-white shadow-2xs">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10.5px] font-extrabold tracking-wider uppercase text-sky-700 bg-sky-50 border border-sky-200">
                <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8]" />
                {config.badge || "NEW LAUNCH"}
              </span>

              <span className="font-semibold text-slate-800 text-xs sm:text-[13px]">
                {config.text || "Enter your announcement message..."}
              </span>

              {config.linkUrl && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-white bg-[#008BF8] text-[10.5px] font-bold shadow-2xs">
                  <span>{config.linkText || "View"}</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-center text-xs text-slate-400">
            The announcement strip is currently turned off and will not render on the homepage.
          </div>
        )}
      </div>

      {/* Configuration Form Controls */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 pb-2 border-b border-slate-100">
          Banner Settings &amp; Content
        </h3>

        {/* Master Active / Disabled Toggle */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50/70 border border-slate-200">
          <div>
            <p className="text-xs sm:text-sm font-bold text-slate-900">
              Display Announcement Strip
            </p>
            <p className="text-xs text-slate-500">
              Turn the banner on or off across the top of the homepage.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => handleUpdate("enabled", e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#008BF8]" />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* Badge Tag */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Badge Label (e.g. NEW LAUNCH or BREAKING)
            </label>
            <input
              type="text"
              value={config.badge}
              onChange={(e) => handleUpdate("badge", e.target.value)}
              placeholder="Enter badge label"
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>

          {/* Action Link Text */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Button / Action Label (e.g. View Bundle)
            </label>
            <input
              type="text"
              value={config.linkText}
              onChange={(e) => handleUpdate("linkText", e.target.value)}
              placeholder="Enter button label"
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>

          {/* Announcement Message */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Announcement Message
            </label>
            <input
              type="text"
              value={config.text}
              onChange={(e) => handleUpdate("text", e.target.value)}
              placeholder="Enter announcement message"
              className="w-full px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>

          {/* Target URL */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Destination URL (e.g. Calendly Link or Route)
            </label>
            <input
              type="text"
              value={config.linkUrl}
              onChange={(e) => handleUpdate("linkUrl", e.target.value)}
              placeholder="Enter a page route or full URL"
              className="w-full px-3.5 py-2 text-xs sm:text-sm font-mono rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════
// 2. GLOBAL FOOTER VIEW
// ═════════════════════════════════════════════════════════════════════
interface AdminFooterViewProps {
  config: GlobalFooterConfig;
  savedConfig?: GlobalFooterConfig;
  headerConfig?: GlobalHeaderConfig;
  savedHeaderConfig?: GlobalHeaderConfig;
  onChange: (updater: (prev: GlobalFooterConfig) => GlobalFooterConfig) => void;
  onSave: () => void;
  saving?: boolean;
  onPickLogo?: (target: "header-logo" | "footer-logo") => void;
  onPickCloudLogo?: (index: number) => void;
  hideHeader?: boolean;
}

export function AdminFooterView({
  config,
  savedConfig,
  headerConfig,
  savedHeaderConfig,
  onChange,
  onSave,
  saving = false,
  onPickLogo,
  onPickCloudLogo,
  hideHeader = false,
}: AdminFooterViewProps) {
  const isBioDirty =
    savedConfig !== undefined &&
    (config.logoUrl !== savedConfig.logoUrl ||
      JSON.stringify(config.cloudLogos) !== JSON.stringify(savedConfig.cloudLogos) ||
      config.badgeText !== savedConfig.badgeText ||
      config.copyrightText !== savedConfig.copyrightText ||
      config.tagline !== savedConfig.tagline ||
      (savedHeaderConfig !== undefined &&
        headerConfig?.logoUrl !== savedHeaderConfig.logoUrl));

  const linkedinUrl =
    config.socialLinks?.linkedin ?? DEFAULT_GLOBAL_FOOTER.socialLinks.linkedin ?? "";
  const savedLinkedinUrl =
    savedConfig?.socialLinks?.linkedin ?? DEFAULT_GLOBAL_FOOTER.socialLinks.linkedin ?? "";
  const youtubeUrl =
    config.socialLinks?.youtube ?? DEFAULT_GLOBAL_FOOTER.socialLinks.youtube ?? "";
  const savedYoutubeUrl =
    savedConfig?.socialLinks?.youtube ?? DEFAULT_GLOBAL_FOOTER.socialLinks.youtube ?? "";
  const isSocialDirty =
    savedConfig !== undefined &&
    (linkedinUrl !== savedLinkedinUrl || youtubeUrl !== savedYoutubeUrl);

  const newsletterTitle =
    config.newsletterTitle ?? DEFAULT_GLOBAL_FOOTER.newsletterTitle ?? "";
  const savedNewsletterTitle =
    savedConfig?.newsletterTitle ?? DEFAULT_GLOBAL_FOOTER.newsletterTitle ?? "";
  const newsletterPlaceholder =
    config.newsletterPlaceholder ?? DEFAULT_GLOBAL_FOOTER.newsletterPlaceholder ?? "";
  const savedNewsletterPlaceholder =
    savedConfig?.newsletterPlaceholder ?? DEFAULT_GLOBAL_FOOTER.newsletterPlaceholder ?? "";
  const newsletterCtaText =
    config.newsletterCtaText ?? DEFAULT_GLOBAL_FOOTER.newsletterCtaText ?? "";
  const savedNewsletterCtaText =
    savedConfig?.newsletterCtaText ?? DEFAULT_GLOBAL_FOOTER.newsletterCtaText ?? "";
  const contactEmail =
    config.contactEmail ?? DEFAULT_GLOBAL_FOOTER.contactEmail ?? "";
  const savedContactEmail =
    savedConfig?.contactEmail ?? DEFAULT_GLOBAL_FOOTER.contactEmail ?? "";
  const contactPhone =
    config.contactPhone ?? DEFAULT_GLOBAL_FOOTER.contactPhone ?? "";
  const savedContactPhone =
    savedConfig?.contactPhone ?? DEFAULT_GLOBAL_FOOTER.contactPhone ?? "";
  const supportEmail =
    config.supportEmail ?? DEFAULT_GLOBAL_FOOTER.supportEmail ?? "";
  const savedSupportEmail =
    savedConfig?.supportEmail ?? DEFAULT_GLOBAL_FOOTER.supportEmail ?? "";

  const isContactDirty =
    savedConfig !== undefined &&
    (newsletterTitle !== savedNewsletterTitle ||
      newsletterPlaceholder !== savedNewsletterPlaceholder ||
      newsletterCtaText !== savedNewsletterCtaText ||
      contactEmail !== savedContactEmail ||
      contactPhone !== savedContactPhone ||
      supportEmail !== savedSupportEmail);

  const solutionsHeading =
    config.columnHeadings?.solutions ??
    DEFAULT_GLOBAL_FOOTER.columnHeadings?.solutions ??
    "Solutions";
  const savedSolutionsHeading =
    savedConfig?.columnHeadings?.solutions ??
    DEFAULT_GLOBAL_FOOTER.columnHeadings?.solutions ??
    "Solutions";
  const companyHeading =
    config.columnHeadings?.company ??
    DEFAULT_GLOBAL_FOOTER.columnHeadings?.company ??
    "Company";
  const savedCompanyHeading =
    savedConfig?.columnHeadings?.company ??
    DEFAULT_GLOBAL_FOOTER.columnHeadings?.company ??
    "Company";

  const solutionsLinks =
    config.columnLinks?.solutions ?? DEFAULT_GLOBAL_FOOTER.columnLinks.solutions;
  const companyLinks =
    config.columnLinks?.company ?? DEFAULT_GLOBAL_FOOTER.columnLinks.company;
  const legalLinks =
    config.columnLinks?.legal ?? DEFAULT_GLOBAL_FOOTER.columnLinks.legal;

  const isLinksDirty =
    savedConfig !== undefined &&
    (solutionsHeading !== savedSolutionsHeading ||
      companyHeading !== savedCompanyHeading ||
      JSON.stringify(solutionsLinks) !==
        JSON.stringify(savedConfig.columnLinks?.solutions ?? DEFAULT_GLOBAL_FOOTER.columnLinks.solutions) ||
      JSON.stringify(companyLinks) !==
        JSON.stringify(savedConfig.columnLinks?.company ?? DEFAULT_GLOBAL_FOOTER.columnLinks.company) ||
      JSON.stringify(legalLinks) !==
        JSON.stringify(savedConfig.columnLinks?.legal ?? DEFAULT_GLOBAL_FOOTER.columnLinks.legal));

  const handleUpdate = <K extends keyof GlobalFooterConfig>(
    field: K,
    value: GlobalFooterConfig[K]
  ) => {
    onChange((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdateColumnHeading = (col: "solutions" | "company", value: string) => {
    onChange((prev) => ({
      ...prev,
      columnHeadings: {
        ...prev.columnHeadings,
        [col]: value,
      },
    }));
  };

  const handleUpdateSocial = (platform: "linkedin" | "youtube", val: string) => {
    onChange((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [platform]: val },
    }));
  };

  const handleUpdateColumnLink = (
    group: "solutions" | "company" | "legal",
    index: number,
    key: "label" | "href",
    value: string
  ) => {
    onChange((prev) => {
      const currentList = [
        ...(prev.columnLinks?.[group] ?? DEFAULT_GLOBAL_FOOTER.columnLinks[group]),
      ];
      currentList[index] = { ...currentList[index], [key]: value };
      return {
        ...prev,
        columnLinks: {
          ...prev.columnLinks,
          [group]: currentList,
        },
      };
    });
  };

  const handleAddColumnLink = (group: "solutions" | "company" | "legal") => {
    onChange((prev) => {
      const currentList = [
        ...(prev.columnLinks?.[group] ?? DEFAULT_GLOBAL_FOOTER.columnLinks[group]),
      ];
      currentList.push({ label: "New Link", href: "/" });
      return {
        ...prev,
        columnLinks: {
          ...prev.columnLinks,
          [group]: currentList,
        },
      };
    });
  };

  const handleRemoveColumnLink = (
    group: "solutions" | "company" | "legal",
    index: number
  ) => {
    onChange((prev) => {
      const currentList = [
        ...(prev.columnLinks?.[group] ?? DEFAULT_GLOBAL_FOOTER.columnLinks[group]),
      ];
      currentList.splice(index, 1);
      return {
        ...prev,
        columnLinks: {
          ...prev.columnLinks,
          [group]: currentList,
        },
      };
    });
  };

  return (
    <div className="space-y-5">
      {!hideHeader && (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl bg-white border border-slate-200/85">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#008BF8] flex items-center justify-center">
              <PanelBottom className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Global Site Footer
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Edit company bio tagline, women-owned business badge, social channels, and copyright text.
          </p>
        </div>

        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center justify-center gap-2 h-10 px-4.5 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold shadow-[0_2px_8px_rgba(0,139,248,0.25)] transition cursor-pointer self-start sm:self-center whitespace-nowrap shrink-0"
        >
          <Save className="w-4 h-4 shrink-0" />
          <span>Save Changes</span>
        </button>
      </div>
      )}

      {/* Brand Identity & Badges */}
      <div
        id="cms-section-footer-brand"
        className={`p-6 rounded-2xl bg-white border shadow-2xs space-y-4 scroll-mt-20 ${
          isBioDirty
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/80"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Brand Logos, Footer Bio &amp; Badges
          </h3>
          {isBioDirty && (
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <Save className="w-3 h-3 shrink-0" />
              <span>{saving ? "Saving..." : "Save Section"}</span>
            </button>
          )}
        </div>

        {onPickLogo && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2 border-b border-slate-100">
            <button
              type="button"
              onClick={() => onPickLogo("header-logo")}
              className="p-3 rounded-xl border-2 border-dashed border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] hover:bg-[#008BF8]/4 flex items-center gap-3 cursor-pointer transition text-left"
            >
              <div className="w-24 h-12 rounded-lg border border-slate-200 bg-white flex items-center justify-center p-1.5 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={headerConfig?.logoUrl || "/logo-color.png"}
                  alt="Navbar Logo"
                  className="max-h-9 max-w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#0F1923] block">
                  Navbar Brand Logo
                </span>
                <span className="text-[11px] font-semibold text-[#008BF8]">
                  Click to pick from Media Vault
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onPickLogo("footer-logo")}
              className="p-3 rounded-xl border-2 border-dashed border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] hover:bg-[#008BF8]/4 flex items-center gap-3 cursor-pointer transition text-left"
            >
              <div className="w-24 h-12 rounded-lg border border-slate-700 bg-[#070D1E] flex items-center justify-center p-1.5 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={config.logoUrl || "/logo-white.png"}
                  alt="Footer Logo"
                  className="max-h-9 max-w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#0F1923] block">
                  Footer White Brand Logo
                </span>
                <span className="text-[11px] font-semibold text-[#008BF8]">
                  Click to pick from Media Vault
                </span>
              </div>
            </button>
          </div>
        )}

        {onPickCloudLogo && (
          <div className="space-y-2 pb-2 border-b border-slate-100">
            <label className="block text-xs font-semibold text-slate-700">
              Footer Cloud Partner Logos (Click any logo to replace from Media Vault)
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(config.cloudLogos && config.cloudLogos.length > 0
                ? config.cloudLogos
                : [
                    { name: "AWS", src: "/media/logos/cloud/aws.svg" },
                    { name: "Azure", src: "/media/logos/cloud/microsoft-azure.svg" },
                    { name: "GCP", src: "/media/logos/cloud/google-cloud.svg" },
                  ]
              ).map((logo, idx) => (
                <button
                  key={`${logo.name}-${idx}`}
                  type="button"
                  onClick={() => onPickCloudLogo(idx)}
                  className="p-2.5 rounded-xl border-2 border-dashed border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] hover:bg-[#008BF8]/4 flex items-center gap-2.5 cursor-pointer transition text-left"
                >
                  <div className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center p-1 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logo.src}
                      alt={logo.name}
                      className="max-h-7 max-w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#0F1923] truncate block">
                      {logo.name}
                    </span>
                    <span className="text-[10.5px] text-[#008BF8] font-medium flex items-center gap-1">
                      <ImageIcon className="w-3 h-3" />
                      Replace
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Badge Eyebrow (e.g. WOMEN-OWNED BUSINESS)
            </label>
            <input
              type="text"
              value={config.badgeText}
              onChange={(e) => handleUpdate("badgeText", e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Copyright Statement
            </label>
            <input
              type="text"
              value={config.copyrightText}
              onChange={(e) => handleUpdate("copyrightText", e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Company Mission / Tagline Paragraph
            </label>
            <textarea
              rows={2}
              value={config.tagline}
              onChange={(e) => handleUpdate("tagline", e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900 leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* Social Media Channels */}
      <div
        id="cms-section-footer-social"
        className={`p-6 rounded-2xl bg-white border shadow-2xs space-y-4 scroll-mt-20 ${
          isSocialDirty
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/80"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Social Media Channel URLs
          </h3>
          {isSocialDirty && (
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <Save className="w-3 h-3 shrink-0" />
              <span>{saving ? "Saving..." : "Save Section"}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              LinkedIn Profile URL
            </label>
            <input
              type="text"
              value={linkedinUrl}
              onChange={(e) => handleUpdateSocial("linkedin", e.target.value)}
              placeholder="Enter LinkedIn page URL"
              className="w-full px-3.5 py-2 text-xs sm:text-sm font-mono rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              YouTube Channel URL
            </label>
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => handleUpdateSocial("youtube", e.target.value)}
              placeholder="Enter YouTube channel URL"
              className="w-full px-3.5 py-2 text-xs sm:text-sm font-mono rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Newsletter & Direct Contact */}
      <div
        id="cms-section-footer-contact"
        className={`p-6 rounded-2xl bg-white border shadow-2xs space-y-4 scroll-mt-20 ${
          isContactDirty
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/80"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Newsletter &amp; Direct Contact
          </h3>
          {isContactDirty && (
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <Save className="w-3 h-3 shrink-0" />
              <span>{saving ? "Saving..." : "Save Section"}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Newsletter Heading
            </label>
            <input
              type="text"
              value={newsletterTitle}
              onChange={(e) => handleUpdate("newsletterTitle", e.target.value)}
              placeholder="Enter newsletter heading"
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Input Placeholder
            </label>
            <input
              type="text"
              value={newsletterPlaceholder}
              onChange={(e) => handleUpdate("newsletterPlaceholder", e.target.value)}
              placeholder="Enter work email"
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Subscribe Button Label
            </label>
            <input
              type="text"
              value={newsletterCtaText}
              onChange={(e) => handleUpdate("newsletterCtaText", e.target.value)}
              placeholder="Enter button label"
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Primary Contact Email
            </label>
            <input
              type="text"
              value={contactEmail}
              onChange={(e) => handleUpdate("contactEmail", e.target.value)}
              placeholder="Enter primary contact email"
              className="w-full px-3.5 py-2 text-xs sm:text-sm font-mono rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Phone Number
            </label>
            <input
              type="text"
              value={contactPhone}
              onChange={(e) => handleUpdate("contactPhone", e.target.value)}
              placeholder="Enter phone number"
              className="w-full px-3.5 py-2 text-xs sm:text-sm font-mono rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Support Email
            </label>
            <input
              type="text"
              value={supportEmail}
              onChange={(e) => handleUpdate("supportEmail", e.target.value)}
              placeholder="Enter support email"
              className="w-full px-3.5 py-2 text-xs sm:text-sm font-mono rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Footer Link Columns */}
      <div
        id="cms-section-footer-links"
        className={`p-6 rounded-2xl bg-white border shadow-2xs space-y-5 scroll-mt-20 ${
          isLinksDirty
            ? "border-amber-400 ring-2 ring-amber-400/20"
            : "border-slate-200/80"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Footer Link Columns
          </h3>
          {isLinksDirty && (
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <Save className="w-3 h-3 shrink-0" />
              <span>{saving ? "Saving..." : "Save Section"}</span>
            </button>
          )}
        </div>

        {(
          [
            {
              key: "solutions",
              title: "Solutions Column",
              headingValue: solutionsHeading,
              headingPlaceholder: "Solutions",
              items: solutionsLinks,
            },
            {
              key: "company",
              title: "Company Column",
              headingValue: companyHeading,
              headingPlaceholder: "Company",
              items: companyLinks,
            },
            {
              key: "legal",
              title: "Bottom Legal Links",
              items: legalLinks,
            },
          ] as const
        ).map((group) => (
          <div key={group.key} className="space-y-2.5 pt-3 border-t first:border-t-0 first:pt-0 border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                {group.title}
              </span>
              <button
                type="button"
                onClick={() => handleAddColumnLink(group.key)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-[#F5F7FB] hover:border-[#008BF8] hover:text-[#008BF8] text-[11px] font-semibold text-slate-600 transition cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Link</span>
              </button>
            </div>

            {group.key !== "legal" && (
              <div className="flex items-center gap-2.5">
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide shrink-0">
                  Column Heading
                </label>
                <input
                  type="text"
                  value={group.headingValue}
                  onChange={(e) =>
                    handleUpdateColumnHeading(group.key, e.target.value)
                  }
                  placeholder={group.headingPlaceholder}
                  className="max-w-xs w-full px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden text-slate-900"
                />
              </div>
            )}

            <div className="space-y-2">
              {group.items.map((item, idx) => (
                <div
                  key={`${group.key}-${idx}`}
                  className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-center"
                >
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) =>
                      handleUpdateColumnLink(group.key, idx, "label", e.target.value)
                    }
                    placeholder="Link label"
                    className="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden text-slate-900"
                  />
                  <input
                    type="text"
                    value={item.href}
                    onChange={(e) =>
                      handleUpdateColumnLink(group.key, idx, "href", e.target.value)
                    }
                    placeholder="Enter a page route or #anchor"
                    className="w-full px-3 py-1.5 text-xs sm:text-sm font-mono rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveColumnLink(group.key, idx)}
                    title="Remove link"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer justify-self-end sm:justify-self-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════
// 3. SEPARATE GLOBAL HEADER & FOOTER VIEW (SITE CONTENT)
// ═════════════════════════════════════════════════════════════════════
interface AdminHeaderFooterCombinedViewProps {
  headerConfig?: GlobalHeaderConfig;
  savedHeaderConfig?: GlobalHeaderConfig;
  footerConfig: GlobalFooterConfig;
  savedFooterConfig?: GlobalFooterConfig;
  onUpdateFooter: (updater: (prev: GlobalFooterConfig) => GlobalFooterConfig) => void;
  onSave: () => void;
  saving?: boolean;
  onPickBrandLogo?: (target: "header-logo" | "footer-logo") => void;
  onPickFooterCloudLogo?: (index: number) => void;
  hideHeader?: boolean;
}

export function AdminHeaderFooterCombinedView({
  headerConfig,
  savedHeaderConfig,
  footerConfig,
  savedFooterConfig,
  onUpdateFooter,
  onSave,
  saving = false,
  onPickBrandLogo,
  onPickFooterCloudLogo,
  hideHeader = false,
}: AdminHeaderFooterCombinedViewProps) {
  return (
    <AdminFooterView
      config={footerConfig}
      savedConfig={savedFooterConfig}
      headerConfig={headerConfig}
      savedHeaderConfig={savedHeaderConfig}
      onChange={onUpdateFooter}
      onSave={onSave}
      saving={saving}
      onPickLogo={onPickBrandLogo}
      onPickCloudLogo={onPickFooterCloudLogo}
      hideHeader={hideHeader}
    />
  );
}
