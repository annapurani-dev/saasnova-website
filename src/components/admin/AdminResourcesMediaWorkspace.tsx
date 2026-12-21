"use client";

import { Bell, BookOpen, Image as ImageIcon } from "lucide-react";
import type {
  AnnouncementStripConfig,
  MediaAssetItem,
  MediaCategory,
  WebsitePageContent,
} from "@/types/admin";
import type {
  BlogItem,
  CaseStudyItem,
  EventItem,
  NewsItem,
  ShowEpisode,
  WebinarItem,
} from "@/components/resources/resourcesData";
import AdminAnnouncementsManagerView from "@/components/admin/AdminAnnouncementsManagerView";
import AdminMediaVaultView, {
  type NamedUsageSource,
} from "@/components/admin/AdminMediaVaultView";
import AdminResourcesChannelManagerView from "@/components/admin/AdminResourcesChannelManagerView";

export type ResourcesMediaSubTab = "channels" | "announcements" | "assets";

interface AdminResourcesMediaWorkspaceProps {
  activeSubTab: ResourcesMediaSubTab;
  onSelectSubTab: (tab: ResourcesMediaSubTab) => void;
  announcementConfig: AnnouncementStripConfig;
  isAnnouncementDirty?: boolean;
  onUpdateAnnouncement: (
    updater: (prev: AnnouncementStripConfig) => AnnouncementStripConfig
  ) => void;
  onSaveAnnouncement: () => void;
  onDiscardAnnouncement?: () => void;
  blogs: BlogItem[];
  onAddBlog: (item?: BlogItem) => void;
  onDeleteBlog: (id: string) => void;
  onUpdateBlog: (id: string, field: keyof BlogItem, value: unknown) => void;
  episodes: ShowEpisode[];
  onAddEpisode: (item?: ShowEpisode) => void;
  onDeleteEpisode: (id: string) => void;
  onUpdateEpisode: (id: string, field: keyof ShowEpisode, value: unknown) => void;
  caseStudies: CaseStudyItem[];
  onAddCaseStudy: (item?: CaseStudyItem) => void;
  onDeleteCaseStudy: (id: string) => void;
  onUpdateCaseStudy: (id: string, field: keyof CaseStudyItem, value: unknown) => void;
  webinars: WebinarItem[];
  onAddWebinar: (item?: WebinarItem) => void;
  onDeleteWebinar: (id: string) => void;
  onUpdateWebinar: (id: string, field: keyof WebinarItem, value: unknown) => void;
  events: EventItem[];
  onAddEvent: (item?: EventItem) => void;
  onDeleteEvent: (id: string) => void;
  onUpdateEvent: (id: string, field: keyof EventItem, value: unknown) => void;
  news: NewsItem[];
  onAddNews: (item?: NewsItem) => void;
  onDeleteNews: (id: string) => void;
  onUpdateNews: (id: string, field: keyof NewsItem, value: unknown) => void;
  onSaveResources: () => void;
  pagesContent?: WebsitePageContent[];
  namedUsageSources?: NamedUsageSource[];
  mediaAssets?: MediaAssetItem[];
  filteredAssets?: MediaAssetItem[];
  selectedMediaCategory: MediaCategory | "all";
  onSelectMediaCategory: (cat: MediaCategory | "all") => void;
  onAssetCreated: (asset: MediaAssetItem) => void;
  onAssetUpdated: (asset: MediaAssetItem, replacedRefsCount: number) => void;
  onAssetDeleted: (assetId: string) => void;
  onShowToast: (msg: string) => void;
}

export default function AdminResourcesMediaWorkspace({
  activeSubTab,
  onSelectSubTab,
  announcementConfig,
  isAnnouncementDirty = false,
  onUpdateAnnouncement,
  onSaveAnnouncement,
  onDiscardAnnouncement,
  blogs,
  onAddBlog,
  onDeleteBlog,
  onUpdateBlog,
  episodes,
  onAddEpisode,
  onDeleteEpisode,
  onUpdateEpisode,
  caseStudies,
  onAddCaseStudy,
  onDeleteCaseStudy,
  onUpdateCaseStudy,
  webinars,
  onAddWebinar,
  onDeleteWebinar,
  onUpdateWebinar,
  events,
  onAddEvent,
  onDeleteEvent,
  onUpdateEvent,
  news,
  onAddNews,
  onDeleteNews,
  onUpdateNews,
  onSaveResources,
  pagesContent = [],
  namedUsageSources = [],
  mediaAssets = [],
  selectedMediaCategory,
  onSelectMediaCategory,
  onAssetCreated,
  onAssetUpdated,
  onAssetDeleted,
  onShowToast,
}: AdminResourcesMediaWorkspaceProps) {
  const subTabs: {
    id: ResourcesMediaSubTab;
    label: string;
    icon: typeof BookOpen;
  }[] = [
    { id: "channels", label: "Resources Channels", icon: BookOpen },
    { id: "announcements", label: "Announcements", icon: Bell },
    { id: "assets", label: "Media & Logo Vault", icon: ImageIcon },
  ];

  return (
    <div className="space-y-5">
      {/* Unified Sub-Tab Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200/80">
        {subTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-semibold whitespace-nowrap transition border-b-2 -mb-px cursor-pointer ${
                isActive
                  ? "border-[#008BF8] text-[#008BF8] bg-white"
                  : "border-transparent text-slate-500 hover:text-[#0F1923] hover:bg-white/60"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.id === "announcements" && isAnnouncementDirty && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              )}
            </button>
          );
        })}
      </div>

      {activeSubTab === "channels" && (
        <AdminResourcesChannelManagerView
          blogs={blogs}
          onAddBlog={onAddBlog}
          onDeleteBlog={onDeleteBlog}
          onUpdateBlog={onUpdateBlog}
          episodes={episodes}
          onAddEpisode={onAddEpisode}
          onDeleteEpisode={onDeleteEpisode}
          onUpdateEpisode={onUpdateEpisode}
          caseStudies={caseStudies}
          onAddCaseStudy={onAddCaseStudy}
          onDeleteCaseStudy={onDeleteCaseStudy}
          onUpdateCaseStudy={onUpdateCaseStudy}
          webinars={webinars}
          onAddWebinar={onAddWebinar}
          onDeleteWebinar={onDeleteWebinar}
          onUpdateWebinar={onUpdateWebinar}
          events={events}
          onAddEvent={onAddEvent}
          onDeleteEvent={onDeleteEvent}
          onUpdateEvent={onUpdateEvent}
          news={news}
          onAddNews={onAddNews}
          onDeleteNews={onDeleteNews}
          onUpdateNews={onUpdateNews}
          mediaAssets={mediaAssets}
          onSave={onSaveResources}
        />
      )}

      {activeSubTab === "announcements" && (
        <AdminAnnouncementsManagerView
          announcementConfig={announcementConfig}
          isDirty={isAnnouncementDirty}
          onUpdateAnnouncement={onUpdateAnnouncement}
          onSave={onSaveAnnouncement}
          onDiscard={onDiscardAnnouncement}
        />
      )}

      {activeSubTab === "assets" && (
        <AdminMediaVaultView
          mediaAssets={mediaAssets}
          selectedMediaCategory={selectedMediaCategory}
          onSelectMediaCategory={onSelectMediaCategory}
          pagesContent={pagesContent}
          namedUsageSources={namedUsageSources}
          blogs={blogs}
          caseStudies={caseStudies}
          events={events}
          news={news}
          onAssetCreated={onAssetCreated}
          onAssetUpdated={onAssetUpdated}
          onAssetDeleted={onAssetDeleted}
          onShowToast={onShowToast}
        />
      )}
    </div>
  );
}
