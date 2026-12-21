"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Edit3,
  Eye,
  FileImage,
  Image as ImageIcon,
  Link2,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  MediaAssetItem,
  MediaCategory,
  WebsitePageContent,
} from "@/types/admin";
import type {
  BlogItem,
  CaseStudyItem,
  EventItem,
  NewsItem,
} from "@/components/resources/resourcesData";

export interface NamedUsageSource {
  label: string;
  data: unknown;
}

interface AdminMediaVaultViewProps {
  mediaAssets: MediaAssetItem[];
  selectedMediaCategory: MediaCategory | "all";
  onSelectMediaCategory: (cat: MediaCategory | "all") => void;
  pagesContent?: WebsitePageContent[];
  namedUsageSources?: NamedUsageSource[];
  blogs?: BlogItem[];
  caseStudies?: CaseStudyItem[];
  events?: EventItem[];
  news?: NewsItem[];
  onAssetCreated: (asset: MediaAssetItem) => void;
  onAssetUpdated: (asset: MediaAssetItem, replacedRefsCount: number) => void;
  onAssetDeleted: (assetId: string) => void;
  onShowToast: (msg: string) => void;
}

const CATEGORY_OPTIONS: Array<{ id: MediaCategory; label: string }> = [
  { id: "client_logos", label: "Client Logos" },
  { id: "cloud_partners", label: "Cloud Partners" },
  { id: "strategic_alliances", label: "Strategic Alliances" },
  { id: "headshots", label: "Headshots & Team" },
  { id: "event_media", label: "Event Media" },
  { id: "brand_badges", label: "Brand Badges" },
];

function collectStringsFromNode(node: unknown, out: string[]): void {
  if (typeof node === "string") {
    if (node.trim()) out.push(node);
    return;
  }
  if (Array.isArray(node)) {
    for (const item of node) {
      collectStringsFromNode(item, out);
    }
    return;
  }
  if (node !== null && typeof node === "object") {
    for (const val of Object.values(node as Record<string, unknown>)) {
      collectStringsFromNode(val, out);
    }
  }
}

function stringListMatchesSrc(strings: string[], src: string): boolean {
  if (!src || src.length < 3) return false;
  return strings.some((s) => s === src || s.includes(src));
}

function filenameToDisplayName(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "");
  return base
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function getCategoryLabel(category: MediaCategory): string {
  return (
    CATEGORY_OPTIONS.find((item) => item.id === category)?.label ??
    category.replace(/_/g, " ")
  );
}

export default function AdminMediaVaultView({
  mediaAssets,
  selectedMediaCategory,
  onSelectMediaCategory,
  pagesContent = [],
  namedUsageSources = [],
  blogs = [],
  caseStudies = [],
  events = [],
  news = [],
  onAssetCreated,
  onAssetUpdated,
  onAssetDeleted,
  onShowToast,
}: AdminMediaVaultViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal state
  const [editorMode, setEditorMode] = useState<"create" | "edit" | null>(null);
  const [editingAsset, setEditingAsset] = useState<MediaAssetItem | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAssetItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAssetItem | null>(null);

  // Form fields (Add / Edit)
  const [sourceInputMode, setSourceInputMode] = useState<"upload" | "url">("upload");
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState<MediaCategory>("client_logos");
  const [formSrc, setFormSrc] = useState("");
  const [formS3Key, setFormS3Key] = useState<string | undefined>(undefined);
  const [formAlt, setFormAlt] = useState("");
  const [formFileSize, setFormFileSize] = useState("Uploaded");
  const [replaceReferences, setReplaceReferences] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Extract string pools once per state snapshot for fast live usage computation
  const usageSearchPools = useMemo(() => {
    const pools: Array<{ label: string; strings: string[] }> = [];

    for (const page of pagesContent) {
      if (page.heroImageUrl) {
        pools.push({
          label: `${page.title} (Hero)`,
          strings: [page.heroImageUrl],
        });
      }
      for (const sec of page.sections) {
        const secStrings: string[] = [];
        if (sec.imageUrl) secStrings.push(sec.imageUrl);
        if (sec.cards) collectStringsFromNode(sec.cards, secStrings);
        if (sec.meta) collectStringsFromNode(sec.meta, secStrings);
        if (secStrings.length > 0) {
          pools.push({
            label: `${page.title} → ${sec.name}`,
            strings: secStrings,
          });
        }
      }
    }

    for (const srcItem of namedUsageSources) {
      if (!srcItem.data) continue;
      const strings: string[] = [];
      collectStringsFromNode(srcItem.data, strings);
      if (strings.length > 0) {
        pools.push({ label: srcItem.label, strings });
      }
    }

    for (const blog of blogs) {
      const s: string[] = [];
      collectStringsFromNode(blog, s);
      if (s.length > 0) pools.push({ label: `Blog: ${blog.title}`, strings: s });
    }

    for (const cs of caseStudies) {
      const s = [cs.logo, cs.fullContent].filter((v): v is string => Boolean(v));
      if (s.length > 0) pools.push({ label: `Case Study: ${cs.client}`, strings: s });
    }

    for (const ev of events) {
      if (ev.image) pools.push({ label: `Event: ${ev.title}`, strings: [ev.image] });
    }

    for (const item of news) {
      if (item.image) pools.push({ label: `News: ${item.title}`, strings: [item.image] });
    }

    return pools;
  }, [pagesContent, namedUsageSources, blogs, caseStudies, events, news]);

  const usageMapById = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const asset of mediaAssets) {
      const matches: string[] = [];
      for (const pool of usageSearchPools) {
        if (stringListMatchesSrc(pool.strings, asset.src)) {
          if (!matches.includes(pool.label)) {
            matches.push(pool.label);
          }
        }
      }
      map[asset.id] = matches;
    }
    return map;
  }, [mediaAssets, usageSearchPools]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: mediaAssets.length };
    for (const cat of CATEGORY_OPTIONS) {
      counts[cat.id] = 0;
    }
    for (const asset of mediaAssets) {
      counts[asset.category] = (counts[asset.category] ?? 0) + 1;
    }
    return counts;
  }, [mediaAssets]);

  const visibleAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mediaAssets.filter((asset) => {
      if (selectedMediaCategory !== "all" && asset.category !== selectedMediaCategory) {
        return false;
      }
      if (!q) return true;
      const haystacks = [
        asset.name,
        asset.alt,
        asset.src,
        ...(usageMapById[asset.id] ?? []),
      ];
      return haystacks.some((h) => h.toLowerCase().includes(q));
    });
  }, [mediaAssets, selectedMediaCategory, searchQuery, usageMapById]);

  const openCreateModal = () => {
    setEditorMode("create");
    setEditingAsset(null);
    setSourceInputMode("upload");
    setFormName("");
    setFormCategory(
      selectedMediaCategory === "all" ? "client_logos" : selectedMediaCategory
    );
    setFormSrc("");
    setFormS3Key(undefined);
    setFormAlt("");
    setFormFileSize("Uploaded");
    setReplaceReferences(true);
    setFormError(null);
  };

  const openEditModal = (asset: MediaAssetItem) => {
    setEditorMode("edit");
    setEditingAsset(asset);
    setSourceInputMode("upload");
    setFormName(asset.name);
    setFormCategory(asset.category);
    setFormSrc(asset.src);
    setFormS3Key(undefined);
    setFormAlt(asset.alt);
    setFormFileSize(asset.fileSize || "Uploaded");
    const liveCount = (usageMapById[asset.id] ?? []).length;
    setReplaceReferences(liveCount > 0);
    setFormError(null);
  };

  const closeEditorModal = () => {
    if (isUploadingFile || isSubmitting) return;
    setEditorMode(null);
    setEditingAsset(null);
    setFormError(null);
  };

  const handleCopyPath = async (asset: MediaAssetItem) => {
    try {
      await navigator.clipboard.writeText(asset.src);
      setCopiedId(asset.id);
      setTimeout(() => setCopiedId((prev) => (prev === asset.id ? null : prev)), 1800);
      onShowToast(`Copied path: ${asset.src}`);
    } catch {
      onShowToast("Failed to copy path to clipboard.");
    }
  };

  const handleFileUpload = async (file: File) => {
    setFormError(null);
    setIsUploadingFile(true);
    try {
      const payload = new FormData();
      payload.append("file", file);

      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: payload,
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Upload failed.");
        return;
      }

      const uploadedUrl = String(data.url || "");
      setFormSrc(uploadedUrl);
      if (data.s3Key) setFormS3Key(String(data.s3Key));
      if (data.fileSize) setFormFileSize(String(data.fileSize));

      const guessedName = filenameToDisplayName(file.name);
      if (!formName.trim() && guessedName) {
        setFormName(guessedName);
      }
      if (!formAlt.trim() && guessedName) {
        setFormAlt(`${guessedName} logo or media asset`);
      }

      onShowToast(`Uploaded ${file.name} (${data.fileSize || "ready"})`);
    } catch {
      setFormError("Network error while uploading image.");
    } finally {
      setIsUploadingFile(false);
    }
  };

  const handleSaveAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formName.trim()) {
      setFormError("Asset name is required.");
      return;
    }
    if (!formSrc.trim()) {
      setFormError("Please upload an image file or provide an image URL.");
      return;
    }
    if (!formAlt.trim()) {
      setFormError("Alt text is required for accessibility & SEO.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editorMode === "create") {
        const res = await fetch("/api/admin/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName.trim(),
            category: formCategory,
            src: formSrc.trim(),
            ...(formS3Key ? { s3Key: formS3Key } : {}),
            alt: formAlt.trim(),
            fileSize: formFileSize.trim() || "Uploaded",
            tags: [],
            inUseLocations: [],
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error || "Failed to register media asset.");
          return;
        }
        onAssetCreated(data.asset);
        onShowToast(`Added "${data.asset.name}" to Media Vault`);
        setEditorMode(null);
      } else if (editorMode === "edit" && editingAsset) {
        const srcChanged = formSrc.trim() !== editingAsset.src;
        const res = await fetch(`/api/admin/media/${editingAsset.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName.trim(),
            category: formCategory,
            src: formSrc.trim(),
            ...(formS3Key ? { s3Key: formS3Key } : {}),
            alt: formAlt.trim(),
            fileSize: formFileSize.trim() || editingAsset.fileSize,
            replaceReferences: srcChanged ? replaceReferences : false,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error || "Failed to update media asset.");
          return;
        }
        const replacedCount = Number(data.replacedReferences?.updatedCount ?? 0);
        onAssetUpdated(data.asset, replacedCount);
        onShowToast(
          replacedCount > 0
            ? `Updated "${data.asset.name}" and synced ${replacedCount} live reference(s)`
            : `Updated "${data.asset.name}"`
        );
        setEditorMode(null);
        setEditingAsset(null);
      }
    } catch {
      setFormError("Unexpected error saving asset.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/media/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        onShowToast(data.error || "Failed to delete media asset.");
        return;
      }
      onAssetDeleted(deleteTarget.id);
      onShowToast(`Deleted "${deleteTarget.name}" from Media Vault`);
      setDeleteTarget(null);
    } catch {
      onShowToast("Network error deleting media asset.");
    } finally {
      setIsDeleting(false);
    }
  };

  const srcHasChangedInEdit =
    editorMode === "edit" &&
    editingAsset !== null &&
    formSrc.trim() !== "" &&
    formSrc.trim() !== editingAsset.src;

  const editingLiveUsages = editingAsset ? usageMapById[editingAsset.id] ?? [] : [];
  const deleteLiveUsages = deleteTarget ? usageMapById[deleteTarget.id] ?? [] : [];

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F1923] tracking-tight">
            Media &amp; Logo Vault
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Upload images &amp; SVG logos, replace assets across live pages, and monitor active references.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-semibold transition cursor-pointer shrink-0 whitespace-nowrap self-start sm:self-auto shadow-sm"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Media Asset</span>
        </button>
      </div>

      {/* Filter & Controls Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 shadow-xs">
        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, alt text, path, or page..."
            className="w-full h-9 pl-8 pr-8 rounded-lg border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#008BF8] focus:outline-none text-xs text-slate-800 placeholder:text-slate-400 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Pills with Live Counts */}
        <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onSelectMediaCategory("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
              selectedMediaCategory === "all"
                ? "bg-[#0F1923] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            <span>All Media</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                selectedMediaCategory === "all"
                  ? "bg-white/20 text-white"
                  : "bg-white text-slate-600"
              }`}
            >
              {categoryCounts.all ?? 0}
            </span>
          </button>

          {CATEGORY_OPTIONS.map((cat) => {
            const active = selectedMediaCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectMediaCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? "bg-[#0F1923] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-600"
                  }`}
                >
                  {categoryCounts[cat.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {visibleAssets.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
          <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <FileImage className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            No matching media assets found
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try clearing your search filter or upload a new image/logo directly into this category.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Reset Search
              </button>
            )}
            <button
              type="button"
              onClick={openCreateModal}
              className="h-8 px-3.5 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Media Asset</span>
            </button>
          </div>
        </div>
      ) : (
        /* Media Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visibleAssets.map((asset) => {
            const liveUsages = usageMapById[asset.id] ?? [];
            const isHeadshot = asset.category === "headshots" || asset.category === "event_media";
            return (
              <div
                key={asset.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between group hover:border-[#008BF8]/60 hover:shadow-sm transition"
              >
                <div>
                  {/* Image Stage */}
                  <div
                    onClick={() => setPreviewAsset(asset)}
                    className="relative aspect-video bg-[#F5F7FB] border-b border-slate-100 flex items-center justify-center p-4 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={asset.src}
                      alt={asset.alt}
                      loading="lazy"
                      className={
                        isHeadshot
                          ? "w-full h-full object-cover rounded-md"
                          : "max-h-24 max-w-[85%] object-contain"
                      }
                    />
                    <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-slate-900/75 text-white text-[9px] font-mono backdrop-blur-xs">
                      {asset.fileSize}
                    </span>

                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/15 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-[#0F1923] text-[11px] font-semibold shadow-sm">
                        <Eye className="w-3 h-3" />
                        Inspect
                      </span>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="p-3.5">
                    <h3 className="text-xs font-bold text-[#0F1923] leading-snug line-clamp-1">
                      {asset.name}
                    </h3>

                    <p
                      title={asset.src}
                      className="text-[10px] font-mono text-slate-500 mt-1 truncate"
                    >
                      {asset.src}
                    </p>

                    <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-semibold">
                        {getCategoryLabel(asset.category)}
                      </span>
                      {liveUsages.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setPreviewAsset(asset)}
                          title={liveUsages.join(" • ")}
                          className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-semibold inline-flex items-center gap-1 hover:bg-emerald-100 transition cursor-pointer"
                        >
                          <MapPin className="w-2.5 h-2.5" />
                          <span>In use ({liveUsages.length})</span>
                        </button>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-400 text-[9px] font-medium">
                          Unused
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="px-3 py-2 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyPath(asset)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-[#008BF8] cursor-pointer px-1.5 py-1 rounded hover:bg-white transition"
                  >
                    {copiedId === asset.id ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === asset.id ? "Copied" : "Copy"}</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(asset)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-[#008BF8] px-2 py-1 rounded hover:bg-white transition cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(asset)}
                      aria-label={`Delete ${asset.name}`}
                      className="inline-flex items-center justify-center p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload / Edit Asset Modal */}
      {editorMode && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeEditorModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#008BF8]/10 text-[#008BF8] flex items-center justify-center">
                  {editorMode === "create" ? (
                    <Upload className="w-4 h-4" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#0F1923]">
                    {editorMode === "create"
                      ? "Upload & Register Media Asset"
                      : `Edit Asset: ${editingAsset?.name}`}
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    {editorMode === "create"
                      ? "Upload to storage or link a URL to make it pickable across CMS pages."
                      : "Update metadata or replace the file across live pages."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeEditorModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAsset} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Source Mode Switch */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    {editorMode === "edit" ? "Image File / Source" : "Media Source"}
                  </label>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                    <button
                      type="button"
                      onClick={() => setSourceInputMode("upload")}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition inline-flex items-center gap-1 ${
                        sourceInputMode === "upload"
                          ? "bg-white text-[#0F1923] shadow-xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <Upload className="w-3 h-3" />
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceInputMode("url")}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition inline-flex items-center gap-1 ${
                        sourceInputMode === "url"
                          ? "bg-white text-[#0F1923] shadow-xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <Link2 className="w-3 h-3" />
                      Path / URL
                    </button>
                  </div>
                </div>

                {sourceInputMode === "upload" ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) void handleFileUpload(file);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
                      isDragging
                        ? "border-[#008BF8] bg-[#008BF8]/5"
                        : "border-slate-200 hover:border-[#008BF8]/60 bg-slate-50/70"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/avif,.svg,.png,.jpg,.jpeg,.webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleFileUpload(file);
                        e.target.value = "";
                      }}
                    />

                    {isUploadingFile ? (
                      <div className="py-3 flex flex-col items-center gap-2">
                        <div className="w-5 h-5 border-2 border-[#008BF8] border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs font-medium text-slate-600">
                          Uploading image...
                        </span>
                      </div>
                    ) : (
                      <div className="py-2 flex flex-col items-center gap-1.5">
                        <Upload className="w-5 h-5 text-[#008BF8]" />
                        <p className="text-xs font-semibold text-slate-700">
                          {editorMode === "edit"
                            ? "Click or drop a replacement file here"
                            : "Click to choose file or drag & drop"}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Supports PNG, JPG, WebP, SVG, GIF, AVIF up to 10 MB
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={formSrc}
                    onChange={(e) => setFormSrc(e.target.value)}
                    placeholder="/uploads/media/... or https://..."
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 focus:border-[#008BF8] focus:outline-none text-xs font-mono text-slate-800"
                  />
                )}

                {/* Current Preview Strip */}
                {formSrc && (
                  <div className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="w-20 h-14 rounded-lg border border-slate-200 bg-[#F5F7FB] flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                      <img
                        src={formSrc}
                        alt={formAlt || "Preview"}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-mono text-slate-700 truncate">
                        {formSrc}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {formFileSize || "Uploaded"}
                      </p>
                    </div>
                  </div>
                )}

                {/* Sync References Callout when swapping image in Edit */}
                {srcHasChangedInEdit && editingAsset && (
                  <div className="p-3 rounded-xl bg-amber-50/90 border border-amber-200 space-y-2">
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div className="text-xs text-amber-900">
                        <p className="font-semibold">
                          Image file path changed
                        </p>
                        <p className="text-[11px] text-amber-800 mt-0.5">
                          Old: <span className="font-mono">{editingAsset.src}</span>
                        </p>
                      </div>
                    </div>
                    <label className="flex items-start gap-2 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={replaceReferences}
                        onChange={(e) => setReplaceReferences(e.target.checked)}
                        className="mt-0.5 rounded border-amber-400 text-[#008BF8] focus:ring-[#008BF8]"
                      />
                      <span className="text-xs font-medium text-amber-950">
                        Automatically update all{" "}
                        <strong>{editingLiveUsages.length}</strong> live site pages,
                        globals &amp; resources currently referencing the old image
                      </span>
                    </label>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Asset Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. AWS Partner Competency Badge"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 focus:border-[#008BF8] focus:outline-none text-xs text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as MediaCategory)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 focus:border-[#008BF8] focus:outline-none text-xs text-slate-800 bg-white"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alt Text (SEO &amp; Screen Readers) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formAlt}
                  onChange={(e) => setFormAlt(e.target.value)}
                  placeholder="Descriptive alt text for this logo or graphic"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 focus:border-[#008BF8] focus:outline-none text-xs text-slate-800"
                  required
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeEditorModal}
                  className="h-9 px-4 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploadingFile}
                  className="h-9 px-4 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                >
                  {isSubmitting
                    ? "Saving..."
                    : editorMode === "create"
                    ? "Save to Vault"
                    : srcHasChangedInEdit && replaceReferences
                    ? "Save & Sync Across Site"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Inspect Modal */}
      {previewAsset && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewAsset(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#008BF8]" />
                <h2 className="text-sm font-bold text-[#0F1923]">{previewAsset.name}</h2>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                  {getCategoryLabel(previewAsset.category)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="min-h-64 max-h-96 p-8 bg-[#F5F7FB] flex items-center justify-center border-b border-slate-100">
              <img
                src={previewAsset.src}
                alt={previewAsset.alt}
                className="max-h-72 max-w-full object-contain"
              />
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                    File Size
                  </span>
                  <span className="font-semibold text-slate-800">{previewAsset.fileSize}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                    Path / URL
                  </span>
                  <span className="font-mono text-[11px] text-slate-700 break-all">
                    {previewAsset.src}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block mb-1.5">
                  Active Live Locations ({(usageMapById[previewAsset.id] ?? []).length})
                </span>
                {(usageMapById[previewAsset.id] ?? []).length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {(usageMapById[previewAsset.id] ?? []).map((loc) => (
                      <span
                        key={loc}
                        className="px-2 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-medium"
                      >
                        {loc}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Not currently referenced in any published page section or resource.
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => void handleCopyPath(previewAsset)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy URL
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = previewAsset;
                      setPreviewAsset(null);
                      openEditModal(target);
                    }}
                    className="h-8 px-3.5 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit / Replace Image
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Protection Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !isDeleting && setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0F1923]">
                  Delete &ldquo;{deleteTarget.name}&rdquo;?
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  This removes the asset record from your Media &amp; Logo Vault.
                </p>
              </div>
            </div>

            {deleteLiveUsages.length > 0 && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5">
                <p className="text-xs font-semibold text-rose-800">
                  Warning: Actively referenced in {deleteLiveUsages.length} place(s):
                </p>
                <ul className="text-[11px] text-rose-700 list-disc pl-4 space-y-0.5 max-h-28 overflow-y-auto">
                  {deleteLiveUsages.map((loc) => (
                    <li key={loc}>{loc}</li>
                  ))}
                </ul>
                <p className="text-[11px] text-rose-700">
                  Consider using <strong>Edit &rarr; Sync Replacement</strong> instead if you want to swap the logo without broken links.
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="h-8 px-3.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="h-8 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {isDeleting ? "Deleting..." : "Delete Asset"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
