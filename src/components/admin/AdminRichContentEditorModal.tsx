"use client";

import React, { useState, useRef } from "react";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Image as ImageIcon,
  Link2,
  Eye,
  Edit3,
  Columns,
  Maximize2,
  Minimize2,
  X,
  Check,
  FileText,
  Award,
} from "lucide-react";
import type {
  BlogItem,
  CaseStudyItem,
} from "@/components/resources/resourcesData";
import type { MediaAssetItem } from "@/types/admin";
import {
  BlogDraftPreview,
  CaseStudyDraftPreview,
  ResourceMediaPickerDrawer,
} from "@/components/admin/AdminResourceDraftPreviews";

export type ContentEditorType = "blog" | "case-study";

interface AdminRichContentEditorModalProps {
  type: ContentEditorType;
  initialData?: BlogItem | CaseStudyItem;
  mediaAssets?: MediaAssetItem[];
  onClose: () => void;
  onSaveBlog?: (blog: BlogItem) => void;
  onSaveCaseStudy?: (caseStudy: CaseStudyItem) => void;
}

const VAULT_ASSET_PRESETS = [
  { label: "AWS Partner Network Logo", url: "/aws-logo.png" },
  { label: "Microsoft Azure Logo", url: "/azure-logo.png" },
  { label: "Google Cloud Logo", url: "/gcp-logo.png" },
  { label: "Jen Dawson Headshot", url: "/jen-dp-cutout.png" },
  { label: "SaaSNova Color Logo", url: "/logo-color.png" },
];

export default function AdminRichContentEditorModal({
  type,
  initialData,
  mediaAssets = [],
  onClose,
  onSaveBlog,
  onSaveCaseStudy,
}: AdminRichContentEditorModalProps) {
  const isEditing = Boolean(initialData);
  const initialBlog = type === "blog" ? (initialData as BlogItem | undefined) : undefined;
  const initialCase =
    type === "case-study" ? (initialData as CaseStudyItem | undefined) : undefined;

  const [viewMode, setViewMode] = useState<"write" | "split" | "preview">("write");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInlineImagePicker, setShowInlineImagePicker] = useState(false);
  const [showMediaVaultFor, setShowMediaVaultFor] = useState<"blog-cover" | "case-logo" | null>(
    null
  );
  const [customImageUrl, setCustomImageUrl] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // ── 1. BLOG STATE (Strictly empty when Add New) ──
  const [blogData, setBlogData] = useState({
    title: initialBlog?.title ?? "",
    slug: initialBlog?.slug ?? "",
    category: initialBlog?.category ?? "",
    filterCategories: (initialBlog?.filterCategories ?? ["all"]) as ("all" | "aws" | "isv")[],
    date: initialBlog?.date ?? "",
    readTime: initialBlog?.readTime ?? "",
    author: initialBlog?.author ?? "",
    coverImage: initialBlog?.image ?? "",
    summary: initialBlog?.summary ?? "",
    takeawaysText: initialBlog?.takeaways?.join("\n") ?? "",
    featured: Boolean(initialBlog?.featured),
    bodyContent: initialBlog?.contentParagraphs?.join("\n\n") ?? "",
  });

  // ── 2. CASE STUDY STATE (Strictly empty when Add New) ──
  const [caseStudyData, setCaseStudyData] = useState({
    client: initialCase?.client ?? "",
    title: initialCase?.title ?? "",
    subtitle: initialCase?.subtitle ?? "",
    badge: initialCase?.badge ?? "",
    refCode: initialCase?.refCode ?? "",
    partnerTier: initialCase?.partnerTier ?? "",
    logo: initialCase?.logo ?? "",
    metric1Num: initialCase?.results?.[0]?.num ?? "",
    metric1Label: initialCase?.results?.[0]?.label ?? "",
    metric2Num: initialCase?.results?.[1]?.num ?? "",
    metric2Label: initialCase?.results?.[1]?.label ?? "",
    metric3Num: initialCase?.results?.[2]?.num ?? "",
    metric3Label: initialCase?.results?.[2]?.label ?? "",
    metric4Num: initialCase?.results?.[3]?.num ?? "",
    metric4Label: initialCase?.results?.[3]?.label ?? "",
    beforeState: initialCase?.beforeState ?? "",
    afterState: initialCase?.afterState ?? "",
    situation: initialCase?.situation ?? "",
    challenge: initialCase?.challenge ?? "",
    solution: initialCase?.solution ?? "",
    benefits: initialCase?.benefits ?? "",
    quoteText: initialCase?.quoteText ?? "",
    quoteAuthor: initialCase?.quoteAuthor ?? "",
    quoteRole: initialCase?.quoteRole ?? "",
    fullContent: initialCase?.fullContent ?? "",
  });

  // Word count & reading time
  const currentContent =
    type === "blog"
      ? blogData.bodyContent
      : [
          caseStudyData.situation,
          caseStudyData.challenge,
          caseStudyData.solution,
          caseStudyData.benefits,
          caseStudyData.quoteText,
          caseStudyData.fullContent,
        ]
          .filter(Boolean)
          .join(" ");
  const wordCount = currentContent.trim().split(/\s+/).filter(Boolean).length;
  const estimatedReadMins = wordCount > 0 ? Math.max(1, Math.ceil(wordCount / 200)) : 0;

  // ── Formatting Toolbar (Blog bodyContent & Case Study fullContent) ──
  const insertFormatting = (prefix: string, suffix = "", defaultText = "text") => {
    if (!textareaRef.current) return;
    const el = textareaRef.current;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = el.value.substring(start, end) || defaultText;
    const replacement = `${prefix}${selected}${suffix}`;
    const updated = el.value.substring(0, start) + replacement + el.value.substring(end);

    if (type === "blog") {
      setBlogData((prev) => ({ ...prev, bodyContent: updated }));
    } else {
      setCaseStudyData((prev) => ({ ...prev, fullContent: updated }));
    }
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 10);
  };

  const handleInsertImage = (url: string, caption = "") => {
    if (!textareaRef.current) return;
    const markdown = caption ? `\n\n![${caption}](${url})\n\n` : `\n\n![](${url})\n\n`;
    const el = textareaRef.current;
    const start = el.selectionStart;
    const updated = el.value.substring(0, start) + markdown + el.value.substring(start);
    if (type === "blog") {
      setBlogData((prev) => ({ ...prev, bodyContent: updated }));
    } else {
      setCaseStudyData((prev) => ({ ...prev, fullContent: updated }));
    }
    setShowInlineImagePicker(false);
    setCustomImageUrl("");
    setImageCaption("");
  };

  const toggleFilterTag = (tag: "aws" | "isv") => {
    setBlogData((prev) => {
      const has = prev.filterCategories.includes(tag);
      const next = has
        ? prev.filterCategories.filter((t) => t !== tag)
        : [...prev.filterCategories, tag];
      return {
        ...prev,
        filterCategories: next.includes("all") ? next : ["all", ...next],
      };
    });
  };

  const parsedTakeaways = blogData.takeawaysText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const previewCaseResults = [
    { num: caseStudyData.metric1Num.trim(), label: caseStudyData.metric1Label.trim() },
    { num: caseStudyData.metric2Num.trim(), label: caseStudyData.metric2Label.trim() },
    { num: caseStudyData.metric3Num.trim(), label: caseStudyData.metric3Label.trim() },
    { num: caseStudyData.metric4Num.trim(), label: caseStudyData.metric4Label.trim() },
  ].filter((r) => r.num || r.label);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (type === "blog") {
      if (!blogData.title.trim()) {
        setValidationError("Please enter an Article Title.");
        return;
      }
      const slug =
        blogData.slug.trim() ||
        blogData.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");

      const paragraphs = blogData.bodyContent
        .split("\n\n")
        .map((p) => p.trim())
        .filter(Boolean);

      const headline = blogData.title.trim();
      const bodyEdited =
        blogData.bodyContent !== (initialBlog?.contentParagraphs?.join("\n\n") ?? "");
      const newBlog: BlogItem = {
        id: initialBlog?.id || `blog-${Date.now().toString().slice(-5)}`,
        title: headline,
        fullTitle: initialBlog && headline === initialBlog.title ? initialBlog.fullTitle : headline,
        slug,
        category: blogData.category.trim(),
        filterCategories: blogData.filterCategories,
        date: blogData.date.trim(),
        readTime:
          blogData.readTime.trim() ||
          (estimatedReadMins > 0 ? `${estimatedReadMins} min read` : ""),
        author: blogData.author.trim(),
        image: blogData.coverImage.trim(),
        summary: blogData.summary.trim(),
        takeaways: parsedTakeaways,
        contentParagraphs: paragraphs,
        ...(bodyEdited ? { htmlContent: "" } : {}),
        featured: blogData.featured,
      };

      onSaveBlog?.(newBlog);
      onClose();
      return;
    }

    if (!caseStudyData.client.trim() || !caseStudyData.title.trim()) {
      setValidationError("Please enter both Client Name and Case Headline.");
      return;
    }

    const cleanResults = previewCaseResults.map((r) => ({
      num: r.num || "—",
      label: r.label || "Metric",
    }));

    const newCase: CaseStudyItem = {
      id: initialCase?.id || `case-${Date.now().toString().slice(-5)}`,
      client: caseStudyData.client.trim(),
      title: caseStudyData.title.trim(),
      subtitle: caseStudyData.subtitle.trim() || undefined,
      badge: caseStudyData.badge.trim(),
      refCode: caseStudyData.refCode.trim() || undefined,
      partnerTier: caseStudyData.partnerTier.trim() || undefined,
      beforeState: caseStudyData.beforeState.trim() || undefined,
      afterState: caseStudyData.afterState.trim() || undefined,
      logo: caseStudyData.logo.trim(),
      situation: caseStudyData.situation.trim(),
      challenge: caseStudyData.challenge.trim(),
      solution: caseStudyData.solution.trim(),
      benefits: caseStudyData.benefits.trim(),
      quoteText: caseStudyData.quoteText.trim() || undefined,
      quoteAuthor: caseStudyData.quoteAuthor.trim() || undefined,
      quoteRole: caseStudyData.quoteRole.trim() || undefined,
      fullContent: caseStudyData.fullContent.trim() || undefined,
      results: cleanResults,
    };

    onSaveCaseStudy?.(newCase);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <form
        onSubmit={handleSubmit}
        className={`bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden transition-all duration-200 ${
          isFullscreen ? "w-full h-full rounded-none" : "w-full max-w-6xl h-full max-h-[92vh]"
        }`}
      >
        {/* 1. TOP BAR */}
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#008BF8] flex items-center justify-center shrink-0">
              {type === "blog" ? <FileText className="w-4 h-4" /> : <Award className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 truncate">
                {type === "blog"
                  ? isEditing
                    ? `Edit Article: ${blogData.title || "Untitled"}`
                    : "New Blog Article"
                  : isEditing
                  ? `Edit Case Study: ${caseStudyData.client || "Untitled"}`
                  : "New Case Study"}
              </h3>
              <p className="text-[11px] text-slate-400">
                {wordCount} words{estimatedReadMins > 0 ? ` · ${estimatedReadMins} min read` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode("write")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  viewMode === "write"
                    ? "bg-white text-[#008BF8] shadow-2xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  viewMode === "split"
                    ? "bg-white text-[#008BF8] shadow-2xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Split</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("preview")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  viewMode === "preview"
                    ? "bg-white text-[#008BF8] shadow-2xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Draft</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. FORMATTING TOOLBAR (Blog & Case Study Word Editor) */}
        {(viewMode === "write" || viewMode === "split") && (
          <div className="px-4 py-2 border-b border-slate-200/80 bg-slate-50/50 flex items-center justify-between gap-2 shrink-0 flex-wrap">
            <div className="flex items-center gap-1 flex-wrap">
              <button
                type="button"
                onClick={() => insertFormatting("**", "**", "bold text")}
                className="p-1.5 rounded-md hover:bg-slate-200/70 text-slate-700 transition cursor-pointer"
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => insertFormatting("*", "*", "italic text")}
                className="p-1.5 rounded-md hover:bg-slate-200/70 text-slate-700 transition cursor-pointer"
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </button>

              <span className="w-px h-4 bg-slate-300 mx-1" />

              <button
                type="button"
                onClick={() => insertFormatting("## ", "", "Section Heading")}
                className="px-2 py-1 rounded-md hover:bg-slate-200/70 text-xs font-bold text-slate-800 transition cursor-pointer"
                title="H2 Heading"
              >
                H2
              </button>

              <button
                type="button"
                onClick={() => insertFormatting("### ", "", "Sub-Heading")}
                className="px-2 py-1 rounded-md hover:bg-slate-200/70 text-xs font-bold text-slate-800 transition cursor-pointer"
                title="H3 Sub-heading"
              >
                H3
              </button>

              <span className="w-px h-4 bg-slate-300 mx-1" />

              <button
                type="button"
                onClick={() => insertFormatting("- ", "", "Bullet point")}
                className="p-1.5 rounded-md hover:bg-slate-200/70 text-slate-700 transition cursor-pointer"
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => insertFormatting("1. ", "", "List item")}
                className="p-1.5 rounded-md hover:bg-slate-200/70 text-slate-700 transition cursor-pointer"
                title="Numbered List"
              >
                <ListOrdered className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => insertFormatting("> ", "", "Quote or callout")}
                className="p-1.5 rounded-md hover:bg-slate-200/70 text-slate-700 transition cursor-pointer"
                title="Quote"
              >
                <Quote className="w-4 h-4" />
              </button>

              <span className="w-px h-4 bg-slate-300 mx-1" />

              <button
                type="button"
                onClick={() => setShowInlineImagePicker((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#008BF8] hover:border-[#008BF8] transition cursor-pointer shadow-2xs"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#008BF8]" />
                <span>Insert Body Image</span>
              </button>

              <button
                type="button"
                onClick={() => insertFormatting("[", "](https://...)", "link text")}
                className="p-1.5 rounded-md hover:bg-slate-200/70 text-slate-700 transition cursor-pointer"
                title="Insert Link"
              >
                <Link2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Inline Body Image Drawer */}
        {showInlineImagePicker && (
          <div className="p-3.5 bg-sky-50/80 border-b border-sky-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-700 mr-1">Media Assets:</span>
              {(mediaAssets.length > 0
                ? mediaAssets.slice(0, 6).map((a) => ({ label: a.name, url: a.src }))
                : VAULT_ASSET_PRESETS
              ).map((asset) => (
                <button
                  key={`${asset.label}-${asset.url}`}
                  type="button"
                  onClick={() => handleInsertImage(asset.url, asset.label)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-medium text-slate-700 hover:border-[#008BF8] hover:text-[#008BF8] transition cursor-pointer"
                >
                  {asset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Or custom image URL..."
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                className="px-2.5 py-1 text-xs rounded-md border border-slate-200 bg-white w-44"
              />
              <input
                type="text"
                placeholder="Caption..."
                value={imageCaption}
                onChange={(e) => setImageCaption(e.target.value)}
                className="px-2.5 py-1 text-xs rounded-md border border-slate-200 bg-white w-28"
              />
              <button
                type="button"
                disabled={!customImageUrl.trim()}
                onClick={() => handleInsertImage(customImageUrl.trim(), imageCaption || "Image")}
                className="px-2.5 py-1 rounded-md bg-[#008BF8] text-white text-xs font-semibold hover:bg-[#0077D6] disabled:opacity-50 transition cursor-pointer"
              >
                Insert
              </button>
              <button
                type="button"
                onClick={() => setShowInlineImagePicker(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 3. WORKSPACE */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          {(viewMode === "write" || viewMode === "split") && (
            <div
              className={`h-full overflow-y-auto p-5 space-y-4 ${
                viewMode === "split"
                  ? "w-full md:w-1/2 border-r border-slate-200"
                  : "w-full max-w-3xl mx-auto"
              }`}
            >
              {validationError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {validationError}
                </div>
              )}

              {/* BLOG FORM FIELDS */}
              {type === "blog" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Article Headline <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={blogData.title}
                      onChange={(e) => setBlogData({ ...blogData, title: e.target.value })}
                      placeholder="e.g. How to Measure Attribution and Keep AWS Partner Funding"
                      className="w-full px-3.5 py-2 text-base sm:text-lg font-bold text-slate-900 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                    />
                  </div>

                  {/* Cover Image Media Vault Picker */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Cover Image (Card &amp; Hero Visual)
                      </label>
                      {blogData.coverImage && (
                        <button
                          type="button"
                          onClick={() => setBlogData({ ...blogData, coverImage: "" })}
                          className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                        >
                          Clear image
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setShowMediaVaultFor(
                          showMediaVaultFor === "blog-cover" ? null : "blog-cover"
                        )
                      }
                      className="w-full p-2.5 rounded-xl border-2 border-dashed border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] hover:bg-sky-50/40 flex items-center gap-3 transition cursor-pointer text-left"
                    >
                      <div className="w-16 h-10 rounded-lg border border-slate-200 bg-[#0A1628] flex items-center justify-center p-1 shrink-0 overflow-hidden">
                        {blogData.coverImage ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={blogData.coverImage}
                            alt="Cover preview"
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-slate-800 block truncate">
                          {blogData.coverImage || "No cover image selected"}
                        </span>
                        <span className="text-[11px] font-semibold text-[#008BF8]">
                          Click to choose from Media Vault
                        </span>
                      </div>
                    </button>

                    {showMediaVaultFor === "blog-cover" && (
                      <ResourceMediaPickerDrawer
                        title="Select Blog Cover Image"
                        assets={mediaAssets}
                        selectedSrc={blogData.coverImage}
                        onSelect={(src) => {
                          setBlogData({ ...blogData, coverImage: src });
                          setShowMediaVaultFor(null);
                        }}
                        onClose={() => setShowMediaVaultFor(null)}
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Category Pill
                      </label>
                      <input
                        type="text"
                        value={blogData.category}
                        onChange={(e) => setBlogData({ ...blogData, category: e.target.value })}
                        placeholder="e.g. AWS APN Compliance"
                        className="w-full px-3 py-1.5 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        URL Slug (Blank to auto-generate)
                      </label>
                      <input
                        type="text"
                        value={blogData.slug}
                        onChange={(e) => setBlogData({ ...blogData, slug: e.target.value })}
                        placeholder="e.g. aws-prm-deadline"
                        className="w-full px-3 py-1.5 text-xs font-mono text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Author Name
                      </label>
                      <input
                        type="text"
                        value={blogData.author}
                        onChange={(e) => setBlogData({ ...blogData, author: e.target.value })}
                        placeholder="e.g. Jen Dawson"
                        className="w-full px-3 py-1.5 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Publish Date
                        </label>
                        <input
                          type="text"
                          value={blogData.date}
                          onChange={(e) => setBlogData({ ...blogData, date: e.target.value })}
                          placeholder="e.g. May 2026"
                          className="w-full px-3 py-1.5 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Read Time
                        </label>
                        <input
                          type="text"
                          value={blogData.readTime}
                          onChange={(e) => setBlogData({ ...blogData, readTime: e.target.value })}
                          placeholder="e.g. 5 min read"
                          className="w-full px-3 py-1.5 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Filter Tab & Featured controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/70 border border-slate-200/80">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-semibold text-slate-600">
                        Live Blog Filter Tabs:
                      </span>
                      {(
                        [
                          { id: "aws", label: "AWS Strategy" },
                          { id: "isv", label: "ISV Programs" },
                        ] as const
                      ).map((tab) => {
                        const active = blogData.filterCategories.includes(tab.id);
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => toggleFilterTag(tab.id)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                              active
                                ? "bg-[#008BF8] text-white border-[#008BF8]"
                                : "bg-white text-slate-600 border-slate-200 hover:border-[#008BF8]"
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={blogData.featured}
                        onChange={(e) =>
                          setBlogData({ ...blogData, featured: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#008BF8] focus:ring-[#008BF8]"
                      />
                      <span>Feature at top of Blog stage</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Card Summary / Excerpt
                    </label>
                    <textarea
                      rows={2}
                      value={blogData.summary}
                      onChange={(e) => setBlogData({ ...blogData, summary: e.target.value })}
                      placeholder="Short 1-2 sentence abstract shown on the blog card..."
                      className="w-full px-3 py-2 text-xs text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Key Takeaways (One highlight per line)
                    </label>
                    <textarea
                      rows={2}
                      value={blogData.takeawaysText}
                      onChange={(e) =>
                        setBlogData({ ...blogData, takeawaysText: e.target.value })
                      }
                      placeholder={"Takeaway 1...\nTakeaway 2..."}
                      className="w-full px-3 py-2 text-xs text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Full Article Content (Separate paragraphs with a blank line)
                    </label>
                    <textarea
                      ref={textareaRef}
                      rows={12}
                      value={blogData.bodyContent}
                      onChange={(e) => setBlogData({ ...blogData, bodyContent: e.target.value })}
                      placeholder="Write your article content here... Use the toolbar above for headings, bold text, quotes, and images."
                      className="w-full p-3.5 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* CASE STUDY FORM FIELDS */}
              {type === "case-study" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Client Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={caseStudyData.client}
                        onChange={(e) =>
                          setCaseStudyData({ ...caseStudyData, client: e.target.value })
                        }
                        placeholder="e.g. Enterprise Security ISV"
                        className="w-full px-3 py-2 text-sm font-bold text-slate-900 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Badge Highlight
                      </label>
                      <input
                        type="text"
                        value={caseStudyData.badge}
                        onChange={(e) =>
                          setCaseStudyData({ ...caseStudyData, badge: e.target.value })
                        }
                        placeholder="e.g. SaaSNova NovaX · AWS"
                        className="w-full px-3 py-2 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {/* Client Logo Picker */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Client Logo (Card &amp; Hero Banner)
                      </label>
                      {caseStudyData.logo && (
                        <button
                          type="button"
                          onClick={() => setCaseStudyData({ ...caseStudyData, logo: "" })}
                          className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                        >
                          Clear logo
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setShowMediaVaultFor(
                          showMediaVaultFor === "case-logo" ? null : "case-logo"
                        )
                      }
                      className="w-full p-2.5 rounded-xl border-2 border-dashed border-slate-300 bg-[#F5F7FB]/70 hover:border-[#008BF8] hover:bg-sky-50/40 flex items-center gap-3 transition cursor-pointer text-left"
                    >
                      <div className="w-16 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center p-1 shrink-0 overflow-hidden">
                        {caseStudyData.logo ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={caseStudyData.logo}
                            alt="Client logo"
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-slate-800 block truncate">
                          {caseStudyData.logo || "No client logo selected"}
                        </span>
                        <span className="text-[11px] font-semibold text-[#008BF8]">
                          Click to choose from Media Vault
                        </span>
                      </div>
                    </button>

                    {showMediaVaultFor === "case-logo" && (
                      <ResourceMediaPickerDrawer
                        title="Select Client Logo"
                        assets={mediaAssets}
                        selectedSrc={caseStudyData.logo}
                        onSelect={(src) => {
                          setCaseStudyData({ ...caseStudyData, logo: src });
                          setShowMediaVaultFor(null);
                        }}
                        onClose={() => setShowMediaVaultFor(null)}
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Case Headline <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={caseStudyData.title}
                      onChange={(e) =>
                        setCaseStudyData({ ...caseStudyData, title: e.target.value })
                      }
                      placeholder="e.g. From Unmanaged to Enterprise-Ready: Scaling AWS Co-Sell Velocity"
                      className="w-full px-3.5 py-2 text-sm sm:text-base font-bold text-slate-900 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Subtitle
                      </label>
                      <input
                        type="text"
                        value={caseStudyData.subtitle}
                        onChange={(e) =>
                          setCaseStudyData({ ...caseStudyData, subtitle: e.target.value })
                        }
                        placeholder="e.g. Strong enterprise momentum."
                        className="w-full px-3 py-1.5 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Reference / Case Code
                      </label>
                      <input
                        type="text"
                        value={caseStudyData.refCode}
                        onChange={(e) =>
                          setCaseStudyData({ ...caseStudyData, refCode: e.target.value })
                        }
                        placeholder="e.g. DOC-REF #CS-03"
                        className="w-full px-3 py-1.5 text-xs font-mono text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Partner Tier Milestone
                      </label>
                      <input
                        type="text"
                        value={caseStudyData.partnerTier}
                        onChange={(e) =>
                          setCaseStudyData({ ...caseStudyData, partnerTier: e.target.value })
                        }
                        placeholder="e.g. AWS Managed Partner (6 Mo)"
                        className="w-full px-3 py-1.5 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {/* 4 Metric Highlights */}
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                    <span className="text-[11px] font-bold text-slate-600 block">
                      Key Metric Highlights (Card &amp; Dossier Bar)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      <div className="space-y-1">
                        <input
                          type="text"
                          value={caseStudyData.metric1Num}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, metric1Num: e.target.value })
                          }
                          placeholder="Stat 1 (e.g. 2K+)"
                          className="w-full text-xs font-bold font-mono text-slate-900 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200"
                        />
                        <input
                          type="text"
                          value={caseStudyData.metric1Label}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, metric1Label: e.target.value })
                          }
                          placeholder="Label (e.g. PSQLs)"
                          className="w-full text-[11px] text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200"
                        />
                      </div>

                      <div className="space-y-1">
                        <input
                          type="text"
                          value={caseStudyData.metric2Num}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, metric2Num: e.target.value })
                          }
                          placeholder="Stat 2 (e.g. 9X)"
                          className="w-full text-xs font-bold font-mono text-slate-900 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200"
                        />
                        <input
                          type="text"
                          value={caseStudyData.metric2Label}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, metric2Label: e.target.value })
                          }
                          placeholder="Label (e.g. Validated ROI)"
                          className="w-full text-[11px] text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200"
                        />
                      </div>

                      <div className="space-y-1">
                        <input
                          type="text"
                          value={caseStudyData.metric3Num}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, metric3Num: e.target.value })
                          }
                          placeholder="Stat 3 (e.g. 300%+)"
                          className="w-full text-xs font-bold font-mono text-slate-900 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200"
                        />
                        <input
                          type="text"
                          value={caseStudyData.metric3Label}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, metric3Label: e.target.value })
                          }
                          placeholder="Label (e.g. Quota)"
                          className="w-full text-[11px] text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200"
                        />
                      </div>

                      <div className="space-y-1">
                        <input
                          type="text"
                          value={caseStudyData.metric4Num}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, metric4Num: e.target.value })
                          }
                          placeholder="Stat 4 (e.g. Managed)"
                          className="w-full text-xs font-bold font-mono text-slate-900 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200"
                        />
                        <input
                          type="text"
                          value={caseStudyData.metric4Label}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, metric4Label: e.target.value })
                          }
                          placeholder="Label (e.g. Status)"
                          className="w-full text-[11px] text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Inside Dossier Content Divider */}
                  <div className="pt-2 border-t border-slate-200">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#008BF8] block mb-2.5">
                      Inside Full Case Study Content
                    </span>

                    <div className="grid grid-cols-1 gap-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Before SaaSNova (Initial State Pill)
                          </label>
                          <input
                            type="text"
                            value={caseStudyData.beforeState}
                            onChange={(e) =>
                              setCaseStudyData({ ...caseStudyData, beforeState: e.target.value })
                            }
                            placeholder="e.g. Unmanaged status · 0 ACE routing"
                            className="w-full px-3 py-1.5 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            After SaaSNova (Outcome State Pill)
                          </label>
                          <input
                            type="text"
                            value={caseStudyData.afterState}
                            onChange={(e) =>
                              setCaseStudyData({ ...caseStudyData, afterState: e.target.value })
                            }
                            placeholder="e.g. Official AWS Managed Partner · 9X ROI"
                            className="w-full px-3 py-1.5 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Situation / Background
                        </label>
                        <textarea
                          rows={2}
                          value={caseStudyData.situation}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, situation: e.target.value })
                          }
                          placeholder="Describe the client's starting situation before SaaSNova..."
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          The Challenge
                        </label>
                        <textarea
                          rows={3}
                          value={caseStudyData.challenge}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, challenge: e.target.value })
                          }
                          placeholder="Key co-sell or marketplace bottlenecks faced..."
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Our Approach (Solution)
                        </label>
                        <textarea
                          rows={3}
                          value={caseStudyData.solution}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, solution: e.target.value })
                          }
                          placeholder="What SaaSNova operators implemented..."
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          The Results (One outcome bullet per line)
                        </label>
                        <textarea
                          rows={3}
                          value={caseStudyData.benefits}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, benefits: e.target.value })
                          }
                          placeholder={"Graduated to AWS Managed Partner in 6 months\nUnlocked 2,000+ PSQLs"}
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>

                      {/* Executive Testimonial Quote Card */}
                      <div className="p-3.5 rounded-xl border border-sky-200/80 bg-sky-50/40 space-y-2.5">
                        <span className="text-[11px] font-bold text-slate-700 block">
                          Executive Testimonial Quote (Right-hand Dossier Callout)
                        </span>
                        <textarea
                          rows={2}
                          value={caseStudyData.quoteText}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, quoteText: e.target.value })
                          }
                          placeholder="Paste client quote shown inside the Case Study Dossier..."
                          className="w-full px-3 py-2 text-xs text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={caseStudyData.quoteAuthor}
                            onChange={(e) =>
                              setCaseStudyData({ ...caseStudyData, quoteAuthor: e.target.value })
                            }
                            placeholder="Speaker Name (e.g. Megan Flanagan)"
                            className="w-full px-3 py-1.5 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white"
                          />
                          <input
                            type="text"
                            value={caseStudyData.quoteRole}
                            onChange={(e) =>
                              setCaseStudyData({ ...caseStudyData, quoteRole: e.target.value })
                            }
                            placeholder="Role & Company (e.g. VP Alliances, Arctic Wolf)"
                            className="w-full px-3 py-1.5 text-xs text-slate-800 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>
                      </div>

                      {/* Full Case Study Detailed Story (Toolbar Connected) */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Full Case Study Story / Extended Architecture Breakdown (Use toolbar above for headings, quotes &amp; images)
                        </label>
                        <textarea
                          ref={textareaRef}
                          rows={9}
                          value={caseStudyData.fullContent}
                          onChange={(e) =>
                            setCaseStudyData({ ...caseStudyData, fullContent: e.target.value })
                          }
                          placeholder="Write detailed full case study sections here (## Architecture, ## Co-Sell Execution, > quotes, images)..."
                          className="w-full p-3.5 text-xs sm:text-sm text-slate-800 rounded-xl border border-slate-200 bg-white focus:border-[#008BF8] focus:outline-hidden leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* RIGHT: EXACT LIVE OUTPUT DRAFT PREVIEW */}
          {(viewMode === "preview" || viewMode === "split") && (
            <div
              className={`h-full overflow-y-auto p-5 sm:p-6 bg-[#F5F7FB] ${
                viewMode === "split" ? "w-full md:w-1/2" : "w-full"
              }`}
            >
              <div className="max-w-3xl mx-auto">
                {type === "blog" ? (
                  <BlogDraftPreview
                    title={blogData.title}
                    category={blogData.category}
                    author={blogData.author}
                    date={blogData.date}
                    readTime={
                      blogData.readTime ||
                      (estimatedReadMins > 0 ? `${estimatedReadMins} min read` : "Read time")
                    }
                    coverImage={blogData.coverImage}
                    summary={blogData.summary}
                    takeaways={parsedTakeaways}
                    bodyContent={blogData.bodyContent}
                    featured={blogData.featured}
                  />
                ) : (
                  <CaseStudyDraftPreview
                    item={{
                      id: initialCase?.id || "preview",
                      client: caseStudyData.client,
                      title: caseStudyData.title,
                      subtitle: caseStudyData.subtitle || undefined,
                      badge: caseStudyData.badge,
                      refCode: caseStudyData.refCode || undefined,
                      partnerTier: caseStudyData.partnerTier || undefined,
                      beforeState: caseStudyData.beforeState || undefined,
                      afterState: caseStudyData.afterState || undefined,
                      logo: caseStudyData.logo,
                      situation: caseStudyData.situation,
                      challenge: caseStudyData.challenge,
                      solution: caseStudyData.solution,
                      benefits: caseStudyData.benefits,
                      quoteText: caseStudyData.quoteText || undefined,
                      quoteAuthor: caseStudyData.quoteAuthor || undefined,
                      quoteRole: caseStudyData.quoteRole || undefined,
                      fullContent: caseStudyData.fullContent || undefined,
                      results: previewCaseResults,
                    }}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* 4. BOTTOM BAR */}
        <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-end gap-2.5 bg-slate-50/50 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold shadow-2xs transition cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>
              {type === "blog"
                ? isEditing
                  ? "Save Article Changes"
                  : "Publish Article"
                : isEditing
                ? "Save Case Study Changes"
                : "Publish Case Study"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
