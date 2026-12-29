"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  Brain,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ExternalLink,
  LogOut,
  BookOpen,
  Briefcase,
  Inbox,
  Menu,
} from "lucide-react";

import {
  AdminTab,
  WebsitePageContent,
  PageSectionItem,
  SectionCardItem,
  MediaAssetItem,
  CalendlyBookingItem,
  CalendlyStatus,
  AdminCareerRoleItem,
  CareerApplicationItem,
  CareerApplicationStatus,
  InboxNotificationItem,
  LeadInquiryItem,
  SupportTicketItem,
  NewsletterSubscriberItem,
  PartnerRegistrationItem,
  RAGKnowledgeState,
  ChatSessionItem,
  ChatSessionReviewStatus,
  LeadStatus,
  TicketPriority,
  TicketStatus,
  MediaCategory,
  AuditLogEntry,
  AuditActionType,
  AnnouncementStripConfig,
  GlobalHeaderConfig,
  GlobalFooterConfig,
  ResourceSpotlightConfig,
} from "@/types/admin";

import {
  INITIAL_PAGES_CONTENT,
  INITIAL_MEDIA_ASSETS,
  INITIAL_RAG_STATE,
  DEFAULT_ANNOUNCEMENT_STRIP,
  DEFAULT_GLOBAL_HEADER,
  DEFAULT_GLOBAL_FOOTER,
  DEFAULT_RESOURCE_SPOTLIGHT,
} from "@/lib/adminData";

import {
  BLOG_POSTS,
  SHOW_EPISODES,
  CASE_STUDIES,
  WEBINARS,
  EVENTS,
  NEWS_ITEMS,
  BlogItem,
  ShowEpisode,
  CaseStudyItem,
  WebinarItem,
  EventItem,
  NewsItem,
} from "@/components/resources/resourcesData";

import AdminLoginView from "@/components/admin/AdminLoginView";
import AdminOverviewView from "@/components/admin/AdminOverviewView";
import AdminCmsStudioView from "@/components/admin/AdminCmsStudioView";
import AdminEnquiriesWorkspace, {
  EnquiriesSubTab,
} from "@/components/admin/AdminEnquiriesWorkspace";
import AdminResourcesMediaWorkspace, {
  ResourcesMediaSubTab,
} from "@/components/admin/AdminResourcesMediaWorkspace";
import AdminAiWorkspace, { AiSubTab } from "@/components/admin/AdminAiWorkspace";
import AdminAuditLogsView from "@/components/admin/AdminAuditLogsView";
import AdminCareerApplicationsView from "@/components/admin/AdminCareerApplicationsView";
import AdminFloatingSaveBar from "@/components/admin/AdminFloatingSaveBar";
import AdminNotificationBell, {
  type AlertChannelConfigPreview,
} from "@/components/admin/AdminNotificationBell";
import type { BrandStory } from "@/components/ExecutiveTestimonials";
import type { HomeExecutionEngineData } from "@/components/ExecutionEngineSection";
import type { HomeSolutionsHubData } from "@/components/SolutionsHub";
import type { HomeStorefrontData } from "@/components/StorefrontSection";
import type { FinalCTAData } from "@/components/FinalCTA";
import type { AboutPageData } from "@/types/about";
import type {
  SolutionsGlobalData,
  PartnersRegistryData,
} from "@/components/admin/AdminPageLiveEditors";

type PendingNavigation =
  | { type: "page"; pageId: string }
  | { type: "tab"; tab: AdminTab }
  | { type: "signout" }
  | { type: "href"; href: string }
  | null;

type WorkspaceGroup =
  | "overview"
  | "content"
  | "resources-media"
  | "enquiries"
  | "careers"
  | "ai"
  | "audit-logs";

function getWorkspaceGroup(tab: AdminTab): WorkspaceGroup {
  if (tab === "overview") return "overview";
  if (tab === "content") return "content";
  if (tab === "resources-manager" || tab === "announcements" || tab === "assets") {
    return "resources-media";
  }
  if (
    tab === "calendly" ||
    tab === "leads" ||
    tab === "support" ||
    tab === "partners" ||
    tab === "subscribers"
  ) {
    return "enquiries";
  }
  if (tab === "careers") return "careers";
  if (
    tab === "ai-analytics" ||
    tab === "rag-indexer" ||
    tab === "chat-logs" ||
    tab === "chat-leads"
  ) {
    return "ai";
  }
  return "audit-logs";
}

function serializeCorePageFields(page: WebsitePageContent): string {
  return JSON.stringify({
    title: page.title ?? "",
    status: page.status ?? "published",
    heroEyebrow: page.heroEyebrow ?? "",
    heroTitle: page.heroTitle ?? "",
    heroSubtitle: page.heroSubtitle ?? "",
    heroCtaText: page.heroCtaText ?? "",
    heroCtaLink: page.heroCtaLink ?? "",
    heroSecondaryCtaText: page.heroSecondaryCtaText ?? "",
    heroSecondaryCtaLink: page.heroSecondaryCtaLink ?? "",
    heroImageUrl: page.heroImageUrl ?? "",
    metaTitle: page.metaTitle ?? "",
    metaDescription: page.metaDescription ?? "",
  });
}

function serializePageSection(sec: PageSectionItem | undefined): string {
  if (!sec) return "";
  return JSON.stringify({
    id: sec.id,
    name: sec.name ?? "",
    eyebrow: sec.eyebrow ?? "",
    headline: sec.headline ?? "",
    subtitle: sec.subtitle ?? "",
    body: sec.body ?? "",
    bullets: sec.bullets ?? [],
    ctaText: sec.ctaText ?? "",
    ctaLink: sec.ctaLink ?? "",
    imageUrl: sec.imageUrl ?? "",
    imageAlt: sec.imageAlt ?? "",
    cards: sec.cards ?? [],
    meta: sec.meta ?? {},
  });
}

function isWebsitePageDirty(
  current: WebsitePageContent | undefined,
  saved: WebsitePageContent | undefined
): boolean {
  if (!current || !saved) return false;
  if (serializeCorePageFields(current) !== serializeCorePageFields(saved)) return true;
  if (current.sections.length !== saved.sections.length) return true;
  return current.sections.some(
    (sec, idx) => serializePageSection(sec) !== serializePageSection(saved.sections[idx])
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  // Authentication Gate State (verified via HttpOnly session cookie)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [currentOperator, setCurrentOperator] = useState<{
    email: string;
    fullName: string;
    role: string;
  } | null>(null);

  // Navigation & Shell State
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Data States (Hydrated from PostgreSQL via /api/admin/bootstrap)
  const [pagesContent, setPagesContent] = useState<WebsitePageContent[]>(INITIAL_PAGES_CONTENT);
  const [savedPagesContent, setSavedPagesContent] = useState<WebsitePageContent[]>(INITIAL_PAGES_CONTENT);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetItem[]>(INITIAL_MEDIA_ASSETS);
  const [calendlyBookings, setCalendlyBookings] = useState<CalendlyBookingItem[]>([]);
  const [leads, setLeads] = useState<LeadInquiryItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberItem[]>([]);
  const [partners, setPartners] = useState<PartnerRegistrationItem[]>([]);
  const [careerApplications, setCareerApplications] = useState<CareerApplicationItem[]>([]);
  const [careerRoles, setCareerRoles] = useState<AdminCareerRoleItem[]>([]);
  const [alertChannelStatus, setAlertChannelStatus] = useState<AlertChannelConfigPreview>({
    emailConfigured: false,
    webhookConfigured: false,
    recipientPreview: "",
  });
  const [isRefreshingNotifications, setIsRefreshingNotifications] = useState(false);
  const [seenNotificationIds, setSeenNotificationIds] = useState<string[]>([]);
  const [focusedEnquiry, setFocusedEnquiry] = useState<{
    subTab: EnquiriesSubTab;
    id: string;
  } | null>(null);
  const [focusedCareerId, setFocusedCareerId] = useState<string | null>(null);
  const [ragState, setRagState] = useState<RAGKnowledgeState>(INITIAL_RAG_STATE);
  const [chatSessions, setChatSessions] = useState<ChatSessionItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [knowledgeTitle, setKnowledgeTitle] = useState("");
  const [knowledgeFilename, setKnowledgeFilename] = useState("company-overview.md");
  const [knowledgeContent, setKnowledgeContent] = useState("");
  const [isUploadingKnowledge, setIsUploadingKnowledge] = useState(false);

  // CMS & Global Config States
  const [selectedPageId, setSelectedPageId] = useState<string>("page-home");
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [selectedMediaCategory, setSelectedMediaCategory] = useState<MediaCategory | "all">("all");
  const [selectedChatSession, setSelectedChatSession] = useState<ChatSessionItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [announcementConfig, setAnnouncementConfig] = useState<AnnouncementStripConfig>(DEFAULT_ANNOUNCEMENT_STRIP);
  const [savedAnnouncementConfig, setSavedAnnouncementConfig] = useState<AnnouncementStripConfig>(DEFAULT_ANNOUNCEMENT_STRIP);
  const [headerConfig, setHeaderConfig] = useState<GlobalHeaderConfig>(DEFAULT_GLOBAL_HEADER);
  const [savedHeaderConfig, setSavedHeaderConfig] = useState<GlobalHeaderConfig>(DEFAULT_GLOBAL_HEADER);
  const [footerConfig, setFooterConfig] = useState<GlobalFooterConfig>(DEFAULT_GLOBAL_FOOTER);
  const [savedFooterConfig, setSavedFooterConfig] = useState<GlobalFooterConfig>(DEFAULT_GLOBAL_FOOTER);
  const [aboutPageData, setAboutPageData] = useState<AboutPageData | null>(null);
  const [savedAboutPageData, setSavedAboutPageData] = useState<AboutPageData | null>(null);
  const [solutionsData, setSolutionsData] = useState<SolutionsGlobalData | null>(null);
  const [savedSolutionsData, setSavedSolutionsData] = useState<SolutionsGlobalData | null>(null);
  const [partnersRegistry, setPartnersRegistry] = useState<PartnersRegistryData | null>(null);
  const [savedPartnersRegistry, setSavedPartnersRegistry] = useState<PartnersRegistryData | null>(null);
  const [homeTestimonials, setHomeTestimonials] = useState<BrandStory[]>([]);
  const [savedHomeTestimonials, setSavedHomeTestimonials] = useState<BrandStory[]>([]);
  const [homeExecutionEngine, setHomeExecutionEngine] =
    useState<HomeExecutionEngineData | null>(null);
  const [savedHomeExecutionEngine, setSavedHomeExecutionEngine] =
    useState<HomeExecutionEngineData | null>(null);
  const [homeSolutionsHub, setHomeSolutionsHub] =
    useState<HomeSolutionsHubData | null>(null);
  const [savedHomeSolutionsHub, setSavedHomeSolutionsHub] =
    useState<HomeSolutionsHubData | null>(null);
  const [homeStorefront, setHomeStorefront] = useState<HomeStorefrontData | null>(null);
  const [savedHomeStorefront, setSavedHomeStorefront] =
    useState<HomeStorefrontData | null>(null);
  const [finalCta, setFinalCta] = useState<FinalCTAData | null>(null);
  const [savedFinalCta, setSavedFinalCta] = useState<FinalCTAData | null>(null);
  const [resourceSpotlightConfig, setResourceSpotlightConfig] = useState<ResourceSpotlightConfig>(DEFAULT_RESOURCE_SPOTLIGHT);
  const [isSavingCms, setIsSavingCms] = useState<boolean>(false);
  const [savingSectionKey, setSavingSectionKey] = useState<string | null>(null);
  const [pendingNavigation, setPendingNavigation] = useState<PendingNavigation>(null);
  const unsavedDialogRef = useRef<HTMLDialogElement | null>(null);

  // Resources Channels State
  const [blogs, setBlogs] = useState<BlogItem[]>(BLOG_POSTS);
  const [episodes, setEpisodes] = useState<ShowEpisode[]>(SHOW_EPISODES);
  const [caseStudies, setCaseStudies] = useState<CaseStudyItem[]>(CASE_STUDIES);
  const [webinars, setWebinars] = useState<WebinarItem[]>(WEBINARS);
  const [events, setEvents] = useState<EventItem[]>(EVENTS);
  const [news, setNews] = useState<NewsItem[]>(NEWS_ITEMS);

  // RAG Indexing State
  const [isIndexing, setIsIndexing] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadBootstrapData = async () => {
    try {
      const res = await fetch("/api/admin/bootstrap", { cache: "no-store" });
      if (!res.ok) return false;
      const data = await res.json();
      if (data.user) setCurrentOperator(data.user);
      if (Array.isArray(data.pages) && data.pages.length) {
        setPagesContent(data.pages);
        setSavedPagesContent(data.pages);
      }
      if (Array.isArray(data.mediaAssets)) setMediaAssets(data.mediaAssets);
      if (Array.isArray(data.calendlyBookings)) setCalendlyBookings(data.calendlyBookings);
      if (Array.isArray(data.leads)) setLeads(data.leads);
      if (Array.isArray(data.tickets)) setTickets(data.tickets);
      if (Array.isArray(data.subscribers)) setSubscribers(data.subscribers);
      if (Array.isArray(data.partners)) setPartners(data.partners);
      if (Array.isArray(data.careerApplications)) {
        setCareerApplications(data.careerApplications);
      }
      if (Array.isArray(data.careerRoles)) {
        setCareerRoles(data.careerRoles);
      }
      if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
      if (data.globals?.announcement_strip) {
        setAnnouncementConfig(data.globals.announcement_strip);
        setSavedAnnouncementConfig(data.globals.announcement_strip);
      }
      if (data.globals?.global_header) {
        setHeaderConfig(data.globals.global_header);
        setSavedHeaderConfig(data.globals.global_header);
      }
      if (data.globals?.global_footer) {
        setFooterConfig(data.globals.global_footer);
        setSavedFooterConfig(data.globals.global_footer);
      }
      if (data.globals?.about_page_data) {
        setAboutPageData(data.globals.about_page_data);
        setSavedAboutPageData(data.globals.about_page_data);
      }
      if (data.globals?.solutions_data) {
        setSolutionsData(data.globals.solutions_data);
        setSavedSolutionsData(data.globals.solutions_data);
      }
      if (data.globals?.partners_registry) {
        setPartnersRegistry(data.globals.partners_registry);
        setSavedPartnersRegistry(data.globals.partners_registry);
      }
      if (Array.isArray(data.globals?.home_testimonials)) {
        setHomeTestimonials(data.globals.home_testimonials);
        setSavedHomeTestimonials(data.globals.home_testimonials);
      }
      if (data.globals?.home_execution_engine) {
        setHomeExecutionEngine(data.globals.home_execution_engine);
        setSavedHomeExecutionEngine(data.globals.home_execution_engine);
      }
      if (data.globals?.home_solutions_hub) {
        setHomeSolutionsHub(data.globals.home_solutions_hub);
        setSavedHomeSolutionsHub(data.globals.home_solutions_hub);
      }
      if (data.globals?.home_storefront) {
        setHomeStorefront(data.globals.home_storefront);
        setSavedHomeStorefront(data.globals.home_storefront);
      }
      if (data.globals?.final_cta) {
        setFinalCta(data.globals.final_cta);
        setSavedFinalCta(data.globals.final_cta);
      }
      if (data.globals?.resource_spotlight) {
        setResourceSpotlightConfig(data.globals.resource_spotlight);
      }
      if (data.resources) {
        if (Array.isArray(data.resources.blogs)) setBlogs(data.resources.blogs);
        if (Array.isArray(data.resources.episodes)) setEpisodes(data.resources.episodes);
        if (Array.isArray(data.resources.caseStudies)) setCaseStudies(data.resources.caseStudies);
        if (Array.isArray(data.resources.webinars)) setWebinars(data.resources.webinars);
        if (Array.isArray(data.resources.events)) setEvents(data.resources.events);
        if (Array.isArray(data.resources.news)) setNews(data.resources.news);
      }
      return true;
    } catch {
      return false;
    }
  };

  const refreshAuditLogs = async () => {
    try {
      const res = await fetch("/api/admin/audit-logs", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.logs)) setAuditLogs(data.logs);
    } catch {}
  };

  const loadRagAndChatData = async () => {
    try {
      const [ragRes, chatRes] = await Promise.all([
        fetch("/api/admin/rag", { cache: "no-store" }),
        fetch("/api/admin/chat-sessions", { cache: "no-store" }),
      ]);
      if (ragRes.ok) {
        const ragData = await ragRes.json();
        if (ragData.rag) setRagState(ragData.rag);
      }
      if (chatRes.ok) {
        const chatData = await chatRes.json();
        if (Array.isArray(chatData.sessions)) {
          const sessions: ChatSessionItem[] = chatData.sessions;
          setChatSessions(sessions);
          setSelectedChatSession(
            (prev) => sessions.find((s) => s.id === prev?.id) ?? sessions[0] ?? null
          );
        }
      }
    } catch {}
  };

  // Auth & Session Check
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.ok) {
          const ok = await loadBootstrapData();
          if (!cancelled) setIsAuthenticated(ok);
        } else if (!cancelled) {
          setIsAuthenticated(false);
        }
      } catch {
        if (!cancelled) setIsAuthenticated(false);
      } finally {
        if (!cancelled) setIsAuthChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const SEEN_STORAGE_KEY = "saasnova_admin_seen_notifications_v1";

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SEEN_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSeenNotificationIds(
            parsed.filter((v): v is string => typeof v === "string")
          );
        }
      }
    } catch {}
  }, []);

  const markNotificationsSeen = async (ids: string[]) => {
    const cleanIds = ids.filter(Boolean);
    if (cleanIds.length === 0) return;

    setSeenNotificationIds((prev) => {
      const merged = Array.from(new Set([...cleanIds, ...prev])).slice(0, 500);
      try {
        window.localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(merged));
      } catch {}
      return merged;
    });

    try {
      await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markSeenIds: cleanIds }),
      });
    } catch {}
  };

  const refreshNotifications = async (showFeedback = false) => {
    setIsRefreshingNotifications(true);
    try {
      const res = await fetch("/api/admin/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.calendlyBookings)) setCalendlyBookings(data.calendlyBookings);
      if (Array.isArray(data.leads)) setLeads(data.leads);
      if (Array.isArray(data.tickets)) setTickets(data.tickets);
      if (Array.isArray(data.subscribers)) setSubscribers(data.subscribers);
      if (Array.isArray(data.partners)) setPartners(data.partners);
      if (Array.isArray(data.careerApplications)) {
        setCareerApplications(data.careerApplications);
      }
      if (Array.isArray(data.careerRoles)) {
        setCareerRoles(data.careerRoles);
      }
      if (Array.isArray(data.seenNotificationIds)) {
        setSeenNotificationIds((prev) => {
          const merged = Array.from(
            new Set([...data.seenNotificationIds, ...prev])
          ).slice(0, 500);
          try {
            window.localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(merged));
          } catch {}
          return merged;
        });
      }
      if (data.alertChannelStatus) {
        setAlertChannelStatus(data.alertChannelStatus);
      }
      if (showFeedback) {
        showToast("Inbox & notifications refreshed");
      }
    } catch {
      if (showFeedback) showToast("Unable to refresh inbox right now.");
    } finally {
      setIsRefreshingNotifications(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    if (
      activeTab === "ai-analytics" ||
      activeTab === "rag-indexer" ||
      activeTab === "chat-logs" ||
      activeTab === "chat-leads"
    ) {
      void loadRagAndChatData();
    }
  }, [activeTab, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    void refreshNotifications(false);
    const intervalId = window.setInterval(() => {
      if (!document.hidden) {
        void refreshNotifications(false);
      }
    }, 45000);
    return () => window.clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleLoginSuccess = async (userEmail: string) => {
    await loadBootstrapData();
    setIsAuthenticated(true);
    showToast(`Welcome back, ${userEmail}! Dashboard unlocked.`);
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    showToast("Signed out. Returning to login...");
    setTimeout(() => {
      setCurrentOperator(null);
      setIsAuthenticated(false);
    }, 300);
  };

  const logAuditEvent = (
    actionType: AuditActionType,
    entityType:
      | "Page Content"
      | "Lead Management"
      | "Media Vault"
      | "Authentication"
      | "Security"
      | "System",
    targetEntity: string,
    changeSummary: string,
    previousValue?: string,
    newValue?: string
  ) => {
    const operatorEmail = currentOperator?.email || "unknown";
    const newEntry: AuditLogEntry = {
      id: `log-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      relativeTime: "Just now",
      operatorEmail,
      operatorRole: currentOperator?.role || "",
      actionType,
      entityType,
      targetEntity,
      changeSummary,
      previousValue,
      newValue,
      ipAddress: "Server Recorded",
      userAgent: "Authenticated Browser Session",
      status: "success",
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
  };

  // Active Page & Dirty Tracking
  const activePage = useMemo(() => {
    return pagesContent.find((p) => p.id === selectedPageId) || pagesContent[0];
  }, [pagesContent, selectedPageId]);

  const savedActivePage = useMemo(() => {
    return savedPagesContent.find((p) => p.id === selectedPageId) || savedPagesContent[0];
  }, [savedPagesContent, selectedPageId]);

  const activeTitle = useMemo(() => {
    if (selectedPageId === "page-header-footer") return "Global Footer";
    return activePage.title;
  }, [selectedPageId, activePage]);

  const activeSlug = useMemo(() => {
    if (selectedPageId === "page-header-footer") return "Header & Footer";
    return activePage.slug;
  }, [selectedPageId, activePage]);

  const activeLiveLink = useMemo(() => {
    if (selectedPageId === "page-header-footer") return "/";
    return activePage.slug;
  }, [selectedPageId, activePage]);

  const isAnnouncementDirty = useMemo(
    () => JSON.stringify(announcementConfig) !== JSON.stringify(savedAnnouncementConfig),
    [announcementConfig, savedAnnouncementConfig]
  );

  const dirtyPageIds = useMemo(() => {
    const dirty = new Set<string>();
    for (const page of pagesContent) {
      if (page.id === "page-header-footer") {
        if (
          JSON.stringify(headerConfig) !== JSON.stringify(savedHeaderConfig) ||
          JSON.stringify(footerConfig) !== JSON.stringify(savedFooterConfig)
        ) {
          dirty.add(page.id);
        }
        continue;
      }
      const saved = savedPagesContent.find((p) => p.id === page.id);
      const homeGlobalsChanged =
        page.id === "page-home" &&
        (JSON.stringify(homeTestimonials) !== JSON.stringify(savedHomeTestimonials) ||
          JSON.stringify(homeExecutionEngine) !==
            JSON.stringify(savedHomeExecutionEngine) ||
          JSON.stringify(homeSolutionsHub) !== JSON.stringify(savedHomeSolutionsHub) ||
          JSON.stringify(homeStorefront) !== JSON.stringify(savedHomeStorefront) ||
          JSON.stringify(finalCta) !== JSON.stringify(savedFinalCta));
      const aboutChanged =
        page.id === "page-about" &&
        JSON.stringify(aboutPageData) !== JSON.stringify(savedAboutPageData);
      const partnersChanged =
        page.id === "page-partners" &&
        JSON.stringify(partnersRegistry) !== JSON.stringify(savedPartnersRegistry);
      const solutionsChanged =
        (page.id === "page-storefront" &&
          JSON.stringify(solutionsData?.storefront) !==
            JSON.stringify(savedSolutionsData?.storefront)) ||
        (page.id === "page-growth" &&
          JSON.stringify(solutionsData?.growthPrograms) !==
            JSON.stringify(savedSolutionsData?.growthPrograms)) ||
        (page.id === "page-fractional" &&
          JSON.stringify(solutionsData?.fractionalOperators) !==
            JSON.stringify(savedSolutionsData?.fractionalOperators)) ||
        (page.id === "page-systems" &&
          JSON.stringify(solutionsData?.systemsOps) !==
            JSON.stringify(savedSolutionsData?.systemsOps));
      if (
        isWebsitePageDirty(page, saved) ||
        homeGlobalsChanged ||
        aboutChanged ||
        partnersChanged ||
        solutionsChanged
      ) {
        dirty.add(page.id);
      }
    }
    return dirty;
  }, [
    pagesContent,
    savedPagesContent,
    headerConfig,
    savedHeaderConfig,
    footerConfig,
    savedFooterConfig,
    aboutPageData,
    savedAboutPageData,
    solutionsData,
    savedSolutionsData,
    partnersRegistry,
    savedPartnersRegistry,
    homeTestimonials,
    savedHomeTestimonials,
    homeExecutionEngine,
    savedHomeExecutionEngine,
    homeSolutionsHub,
    savedHomeSolutionsHub,
    homeStorefront,
    savedHomeStorefront,
    finalCta,
    savedFinalCta,
  ]);

  const isActivePageDirty = dirtyPageIds.has(selectedPageId);

  const isCoreHeroDirty = useMemo(() => {
    if (selectedPageId === "page-header-footer") return false;
    return serializeCorePageFields(activePage) !== serializeCorePageFields(savedActivePage);
  }, [selectedPageId, activePage, savedActivePage]);

  // Exclude redundant hero section from Module 2 because Hero is already edited in Module 1
  const editableSections = useMemo(() => {
    return activePage.sections
      .map((section, originalIndex) => ({ section, originalIndex }))
      .filter(({ section }) => section.id !== "hero");
  }, [activePage.sections]);

  const isCoreFieldDirty = (field: keyof WebsitePageContent): boolean => {
    return String(activePage[field] ?? "") !== String(savedActivePage?.[field] ?? "");
  };

  const getSavedSectionByKeyOrIndex = (sectionId: string, originalIndex: number) => {
    return (
      savedActivePage?.sections.find((s) => s.id === sectionId) ||
      savedActivePage?.sections[originalIndex]
    );
  };

  const isSectionDirty = (sectionId: string, originalIndex: number): boolean => {
    if (selectedPageId === "page-home") {
      if (
        sectionId === "how-we-execute" &&
        JSON.stringify(homeExecutionEngine) !== JSON.stringify(savedHomeExecutionEngine)
      ) {
        return true;
      }
      if (
        sectionId === "solutions" &&
        JSON.stringify(homeSolutionsHub) !== JSON.stringify(savedHomeSolutionsHub)
      ) {
        return true;
      }
      if (
        sectionId === "testimonials" &&
        JSON.stringify(homeTestimonials) !== JSON.stringify(savedHomeTestimonials)
      ) {
        return true;
      }
      if (
        sectionId === "storefront-launch" &&
        JSON.stringify(homeStorefront) !== JSON.stringify(savedHomeStorefront)
      ) {
        return true;
      }
    }
    const curr = activePage.sections[originalIndex];
    const saved = getSavedSectionByKeyOrIndex(sectionId, originalIndex);
    return serializePageSection(curr) !== serializePageSection(saved);
  };

  const isSectionFieldDirty = (
    sectionId: string,
    originalIndex: number,
    field: keyof PageSectionItem
  ): boolean => {
    const curr = activePage.sections[originalIndex]?.[field];
    const saved = getSavedSectionByKeyOrIndex(sectionId, originalIndex)?.[field];
    return JSON.stringify(curr ?? "") !== JSON.stringify(saved ?? "");
  };

  // Page & Section Mutations
  const handleUpdateActivePage = (field: keyof WebsitePageContent, value: unknown) => {
    const operatorLabel = currentOperator?.fullName || "Operator";
    setPagesContent((prev) =>
      prev.map((page) =>
        page.id === selectedPageId
          ? {
              ...page,
              [field]: value,
              lastUpdated: "Just now",
              updatedBy: operatorLabel,
            }
          : page
      )
    );
  };

  const handleUpdateSection = (
    sectionIndex: number,
    field: keyof PageSectionItem,
    value: unknown
  ) => {
    const operatorLabel = currentOperator?.fullName || "Operator";
    setPagesContent((prev) =>
      prev.map((page) => {
        if (page.id !== selectedPageId) return page;
        const updated = [...page.sections];
        updated[sectionIndex] = {
          ...updated[sectionIndex],
          [field]: value,
        };
        return {
          ...page,
          sections: updated,
          lastUpdated: "Just now",
          updatedBy: operatorLabel,
        };
      })
    );
  };

  const handleAddBullet = (sectionIndex: number) => {
    setPagesContent((prev) =>
      prev.map((page) => {
        if (page.id !== selectedPageId) return page;
        const updated = [...page.sections];
        const bullets = [...(updated[sectionIndex].bullets || [])];
        bullets.push("New operational capability or deliverable point...");
        updated[sectionIndex] = { ...updated[sectionIndex], bullets };
        return { ...page, sections: updated, lastUpdated: "Just now" };
      })
    );
    showToast("Added new bullet point");
  };

  const handleUpdateBullet = (sectionIndex: number, bulletIndex: number, value: string) => {
    setPagesContent((prev) =>
      prev.map((page) => {
        if (page.id !== selectedPageId) return page;
        const updated = [...page.sections];
        const bullets = [...(updated[sectionIndex].bullets || [])];
        bullets[bulletIndex] = value;
        updated[sectionIndex] = { ...updated[sectionIndex], bullets };
        return { ...page, sections: updated, lastUpdated: "Just now" };
      })
    );
  };

  const handleDeleteBullet = (sectionIndex: number, bulletIndex: number) => {
    setPagesContent((prev) =>
      prev.map((page) => {
        if (page.id !== selectedPageId) return page;
        const updated = [...page.sections];
        const bullets = [...(updated[sectionIndex].bullets || [])];
        bullets.splice(bulletIndex, 1);
        updated[sectionIndex] = { ...updated[sectionIndex], bullets };
        return { ...page, sections: updated, lastUpdated: "Just now" };
      })
    );
    showToast("Removed bullet point");
  };

  const handleAddCard = (sectionIndex: number) => {
    setPagesContent((prev) =>
      prev.map((page) => {
        if (page.id !== selectedPageId) return page;
        const updated = [...page.sections];
        const cards = [...(updated[sectionIndex].cards || [])];
        cards.push({
          id: `card-${Date.now()}`,
          title: "New Feature / Metric",
          description: "Clear description of this deliverable or key metric...",
          tag: "Core",
          metric: "New",
        });
        updated[sectionIndex] = { ...updated[sectionIndex], cards };
        return { ...page, sections: updated, lastUpdated: "Just now" };
      })
    );
    showToast("Added new feature card");
  };

  const handleUpdateCard = (
    sectionIndex: number,
    cardIndex: number,
    field: keyof SectionCardItem,
    value: string
  ) => {
    setPagesContent((prev) =>
      prev.map((page) => {
        if (page.id !== selectedPageId) return page;
        const updated = [...page.sections];
        const cards = [...(updated[sectionIndex].cards || [])];
        cards[cardIndex] = { ...cards[cardIndex], [field]: value };
        updated[sectionIndex] = { ...updated[sectionIndex], cards };
        return { ...page, sections: updated, lastUpdated: "Just now" };
      })
    );
  };

  const handleDeleteCard = (sectionIndex: number, cardIndex: number) => {
    setPagesContent((prev) =>
      prev.map((page) => {
        if (page.id !== selectedPageId) return page;
        const updated = [...page.sections];
        const cards = [...(updated[sectionIndex].cards || [])];
        cards.splice(cardIndex, 1);
        updated[sectionIndex] = { ...updated[sectionIndex], cards };
        return { ...page, sections: updated, lastUpdated: "Just now" };
      })
    );
    showToast("Removed card");
  };

  const toggleCollapseSection = (sectionId: string) => {
    setCollapsedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  const expandSection = (sectionId: string) => {
    setCollapsedSections((prev) => (prev[sectionId] ? { ...prev, [sectionId]: false } : prev));
  };

  const toggleCollapseAll = (collapse: boolean) => {
    const nextMap: Record<string, boolean> = {};
    editableSections.forEach(({ section }) => {
      nextMap[section.id] = collapse;
    });
    setCollapsedSections(nextMap);
  };

  // Discard & Soft-Block Navigation Guards
  const handleDiscardPageChanges = (pageId: string = selectedPageId) => {
    if (pageId === "page-header-footer") {
      setHeaderConfig(savedHeaderConfig);
      setFooterConfig(savedFooterConfig);
      showToast("Reverted unsaved header & footer edits.");
      return;
    }
    const saved = savedPagesContent.find((p) => p.id === pageId);
    if (!saved) return;
    setPagesContent((prev) => prev.map((p) => (p.id === pageId ? saved : p)));
    if (pageId === "page-home") {
      setHomeTestimonials(savedHomeTestimonials);
      setHomeExecutionEngine(savedHomeExecutionEngine);
      setHomeSolutionsHub(savedHomeSolutionsHub);
      setHomeStorefront(savedHomeStorefront);
      setFinalCta(savedFinalCta);
    } else if (pageId === "page-about") {
      setAboutPageData(savedAboutPageData);
    } else if (pageId === "page-partners") {
      setPartnersRegistry(savedPartnersRegistry);
    } else if (
      pageId === "page-storefront" ||
      pageId === "page-growth" ||
      pageId === "page-fractional" ||
      pageId === "page-systems"
    ) {
      setSolutionsData(savedSolutionsData);
    }
    showToast(`Reverted unsaved edits on ${saved.title}.`);
  };

  const requestPageChange = (nextPageId: string) => {
    if (nextPageId === selectedPageId) return;
    if (isActivePageDirty) {
      setPendingNavigation({ type: "page", pageId: nextPageId });
      return;
    }
    setSelectedPageId(nextPageId);
  };

  const hasActiveUnsavedChanges =
    (activeTab === "content" && isActivePageDirty) ||
    (activeTab === "announcements" && isAnnouncementDirty);

  const requestTabChange = (nextTab: AdminTab) => {
    setIsMobileSidebarOpen(false);
    if (nextTab === activeTab) return;
    if (hasActiveUnsavedChanges) {
      setPendingNavigation({ type: "tab", tab: nextTab });
      return;
    }
    setActiveTab(nextTab);
  };

  const requestSignOut = () => {
    if (hasActiveUnsavedChanges) {
      setPendingNavigation({ type: "signout" });
      return;
    }
    void handleSignOut();
  };

  const executePendingNavigation = (target: NonNullable<PendingNavigation>) => {
    if (target.type === "page") setSelectedPageId(target.pageId);
    if (target.type === "tab") setActiveTab(target.tab);
    if (target.type === "signout") void handleSignOut();
    if (target.type === "href") router.push(target.href);
  };

  // Capture same-tab internal anchor clicks when active view has unsaved changes (Academy pattern)
  useEffect(() => {
    if (!hasActiveUnsavedChanges) return;

    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const targetEl = e.target as HTMLElement | null;
      const anchor = targetEl?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      setPendingNavigation({
        type: "href",
        href: `${url.pathname}${url.search}${url.hash}`,
      });
    };

    document.addEventListener("click", onDocumentClick, true);
    return () => document.removeEventListener("click", onDocumentClick, true);
  }, [hasActiveUnsavedChanges]);

  useEffect(() => {
    const dialog = unsavedDialogRef.current;
    if (!dialog) return;
    if (pendingNavigation && !dialog.open) {
      dialog.showModal();
    } else if (!pendingNavigation && dialog.open) {
      dialog.close();
    }
  }, [pendingNavigation]);

  useEffect(() => {
    if (dirtyPageIds.size === 0 && !isAnnouncementDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirtyPageIds.size, isAnnouncementDirty]);

  // Persistence Handlers
  const handleSaveAll = async (): Promise<boolean> => {
    if (selectedPageId === "page-header-footer") {
      return await handleSaveHeaderAndFooter();
    }
    if (selectedPageId === "page-resources") {
      return await handleSaveResources();
    }

    setIsSavingCms(true);
    try {
      const res = await fetch(`/api/admin/pages/${encodeURIComponent(activePage.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: activePage.title,
          heroEyebrow: activePage.heroEyebrow ?? null,
          heroTitle: activePage.heroTitle,
          heroSubtitle: activePage.heroSubtitle,
          heroCtaText: activePage.heroCtaText ?? null,
          heroCtaLink: activePage.heroCtaLink ?? null,
          heroSecondaryCtaText: activePage.heroSecondaryCtaText ?? null,
          heroSecondaryCtaLink: activePage.heroSecondaryCtaLink ?? null,
          heroImageUrl: activePage.heroImageUrl ?? null,
          metaTitle: activePage.metaTitle ?? null,
          metaDescription: activePage.metaDescription,
          status: activePage.status,
          sections: activePage.sections,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Failed to save page changes.");
        return false;
      }
      const savedPage = data.page || activePage;
      if (selectedPageId === "page-home") {
        const homeGlobalSaves: { key: string; payload: unknown; onSaved: () => void }[] =
          [];

        if (
          JSON.stringify(homeTestimonials) !== JSON.stringify(savedHomeTestimonials)
        ) {
          homeGlobalSaves.push({
            key: "home_testimonials",
            payload: homeTestimonials,
            onSaved: () => setSavedHomeTestimonials(homeTestimonials),
          });
        }
        if (
          homeExecutionEngine &&
          JSON.stringify(homeExecutionEngine) !==
            JSON.stringify(savedHomeExecutionEngine)
        ) {
          homeGlobalSaves.push({
            key: "home_execution_engine",
            payload: homeExecutionEngine,
            onSaved: () => setSavedHomeExecutionEngine(homeExecutionEngine),
          });
        }
        if (
          homeSolutionsHub &&
          JSON.stringify(homeSolutionsHub) !== JSON.stringify(savedHomeSolutionsHub)
        ) {
          homeGlobalSaves.push({
            key: "home_solutions_hub",
            payload: homeSolutionsHub,
            onSaved: () => setSavedHomeSolutionsHub(homeSolutionsHub),
          });
        }
        if (
          homeStorefront &&
          JSON.stringify(homeStorefront) !== JSON.stringify(savedHomeStorefront)
        ) {
          homeGlobalSaves.push({
            key: "home_storefront",
            payload: homeStorefront,
            onSaved: () => setSavedHomeStorefront(homeStorefront),
          });
        }
        if (finalCta && JSON.stringify(finalCta) !== JSON.stringify(savedFinalCta)) {
          homeGlobalSaves.push({
            key: "final_cta",
            payload: finalCta,
            onSaved: () => setSavedFinalCta(finalCta),
          });
        }

        for (const item of homeGlobalSaves) {
          const gRes = await fetch(`/api/admin/globals/${item.key}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ configData: item.payload }),
          });
          if (!gRes.ok) {
            showToast(`Saved page copy, but failed to save ${item.key}.`);
            return false;
          }
          item.onSaved();
        }
      } else if (
        selectedPageId === "page-about" &&
        aboutPageData &&
        JSON.stringify(aboutPageData) !== JSON.stringify(savedAboutPageData)
      ) {
        const gRes = await fetch("/api/admin/globals/about_page_data", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ configData: aboutPageData }),
        });
        if (!gRes.ok) {
          showToast("Saved page copy, but failed to save about_page_data.");
          return false;
        }
        setSavedAboutPageData(aboutPageData);
      } else if (
        selectedPageId === "page-partners" &&
        partnersRegistry &&
        JSON.stringify(partnersRegistry) !== JSON.stringify(savedPartnersRegistry)
      ) {
        const gRes = await fetch("/api/admin/globals/partners_registry", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ configData: partnersRegistry }),
        });
        if (!gRes.ok) {
          showToast("Saved page copy, but failed to save partners_registry.");
          return false;
        }
        setSavedPartnersRegistry(partnersRegistry);
      } else if (
        (selectedPageId === "page-storefront" ||
          selectedPageId === "page-growth" ||
          selectedPageId === "page-fractional" ||
          selectedPageId === "page-systems") &&
        solutionsData &&
        JSON.stringify(solutionsData) !== JSON.stringify(savedSolutionsData)
      ) {
        const gRes = await fetch("/api/admin/globals/solutions_data", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ configData: solutionsData }),
        });
        if (!gRes.ok) {
          showToast("Saved page copy, but failed to save solutions_data.");
          return false;
        }
        setSavedSolutionsData(solutionsData);
      }
      setPagesContent((prev) =>
        prev.map((p) => (p.id === selectedPageId ? savedPage : p))
      );
      setSavedPagesContent((prev) =>
        prev.map((p) => (p.id === selectedPageId ? savedPage : p))
      );
      await refreshAuditLogs();
      showToast(`✓ Saved ${activePage.title} to database & refreshed live cache!`);
      return true;
    } catch {
      showToast("Network error while saving page.");
      return false;
    } finally {
      setIsSavingCms(false);
    }
  };

  const persistPagePayload = async (payload: WebsitePageContent) => {
    const res = await fetch(`/api/admin/pages/${encodeURIComponent(payload.id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: payload.title,
        heroEyebrow: payload.heroEyebrow ?? null,
        heroTitle: payload.heroTitle,
        heroSubtitle: payload.heroSubtitle,
        heroCtaText: payload.heroCtaText ?? null,
        heroCtaLink: payload.heroCtaLink ?? null,
        heroSecondaryCtaText: payload.heroSecondaryCtaText ?? null,
        heroSecondaryCtaLink: payload.heroSecondaryCtaLink ?? null,
        heroImageUrl: payload.heroImageUrl ?? null,
        metaTitle: payload.metaTitle ?? null,
        metaDescription: payload.metaDescription,
        status: payload.status,
        sections: payload.sections,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Failed to save section.");
    }
    return (data.page || payload) as WebsitePageContent;
  };

  const persistGlobalKey = async (key: string, configData: unknown) => {
    const gRes = await fetch(`/api/admin/globals/${encodeURIComponent(key)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ configData }),
    });
    const data = await gRes.json().catch(() => ({}));
    if (!gRes.ok) {
      throw new Error(data.error || `Failed to save ${key}.`);
    }
  };

  const handleSaveCoreHero = async () => {
    const base = savedActivePage || activePage;
    const hostIdx = activePage.sections.findIndex((s) => s.id !== "hero");
    const mergedSections = [...base.sections];
    if (hostIdx >= 0 && mergedSections[hostIdx]) {
      const activeMeta = (activePage.sections[hostIdx]?.meta || {}) as Record<string, unknown>;
      const baseMeta = (mergedSections[hostIdx].meta || {}) as Record<string, unknown>;
      const nextMeta = { ...baseMeta };
      if ("heroCloudLogos" in activeMeta) nextMeta.heroCloudLogos = activeMeta.heroCloudLogos;
      else delete nextMeta.heroCloudLogos;
      mergedSections[hostIdx] = { ...mergedSections[hostIdx], meta: nextMeta };
    }

    setSavingSectionKey("core-hero");
    try {
      const savedPage = await persistPagePayload({
        ...base,
        title: activePage.title,
        status: activePage.status,
        heroEyebrow: activePage.heroEyebrow,
        heroTitle: activePage.heroTitle,
        heroSubtitle: activePage.heroSubtitle,
        heroCtaText: activePage.heroCtaText,
        heroCtaLink: activePage.heroCtaLink,
        heroSecondaryCtaText: activePage.heroSecondaryCtaText,
        heroSecondaryCtaLink: activePage.heroSecondaryCtaLink,
        heroImageUrl: activePage.heroImageUrl,
        metaTitle: activePage.metaTitle,
        metaDescription: activePage.metaDescription,
        sections: mergedSections,
      });
      setSavedPagesContent((prev) =>
        prev.map((p) => (p.id === selectedPageId ? savedPage : p))
      );
      await refreshAuditLogs();
      showToast(`✓ Saved ${activePage.title} Hero & Core settings!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save Hero section.");
    } finally {
      setSavingSectionKey(null);
    }
  };

  const handleSaveSingleSection = async (sectionId: string, originalIndex: number) => {
    setSavingSectionKey(`section-${sectionId}`);
    try {
      if (selectedPageId === "page-home") {
        if (sectionId === "how-we-execute" && homeExecutionEngine) {
          await persistGlobalKey("home_execution_engine", homeExecutionEngine);
          setSavedHomeExecutionEngine(homeExecutionEngine);
        } else if (sectionId === "solutions" && homeSolutionsHub) {
          await persistGlobalKey("home_solutions_hub", homeSolutionsHub);
          setSavedHomeSolutionsHub(homeSolutionsHub);
        } else if (sectionId === "testimonials") {
          await persistGlobalKey("home_testimonials", homeTestimonials);
          setSavedHomeTestimonials(homeTestimonials);
        } else if (sectionId === "storefront-launch" && homeStorefront) {
          await persistGlobalKey("home_storefront", homeStorefront);
          setSavedHomeStorefront(homeStorefront);
        }
      }

      const base = savedActivePage || activePage;
      const editedSection = activePage.sections[originalIndex];
      const savedSection = base.sections[originalIndex];
      if (
        editedSection &&
        serializePageSection(editedSection) !== serializePageSection(savedSection)
      ) {
        const mergedSections = [...base.sections];
        mergedSections[originalIndex] = editedSection;
        const savedPage = await persistPagePayload({
          ...base,
          sections: mergedSections,
        });
        setSavedPagesContent((prev) =>
          prev.map((p) => (p.id === selectedPageId ? savedPage : p))
        );
      }

      await refreshAuditLogs();
      showToast(`✓ Saved "${editedSection?.name || sectionId}"!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save section.");
    } finally {
      setSavingSectionKey(null);
    }
  };

  const handleSaveFinalCtaSection = async () => {
    if (!finalCta) return;
    setSavingSectionKey("final-cta");
    try {
      await persistGlobalKey("final_cta", finalCta);
      setSavedFinalCta(finalCta);
      await refreshAuditLogs();
      showToast("✓ Saved Closing Final CTA!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save Final CTA.");
    } finally {
      setSavingSectionKey(null);
    }
  };

  const handleSaveAboutSlice = async (
    sliceKey: "journey" | "founder" | "team" | "clients" | "philosophy"
  ) => {
    if (!aboutPageData) return;
    setSavingSectionKey(`about-${sliceKey}`);
    try {
      const base = savedAboutPageData || aboutPageData;
      const merged: AboutPageData = {
        ...base,
        [sliceKey]: aboutPageData[sliceKey],
      };
      await persistGlobalKey("about_page_data", merged);
      setSavedAboutPageData(merged);
      await refreshAuditLogs();
      showToast(`✓ Saved About Us (${sliceKey})!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save About section.");
    } finally {
      setSavingSectionKey(null);
    }
  };

  const handleSaveSolutionsSlice = async (
    sliceKey:
      | "storefront-marquee"
      | "storefront-journey"
      | "storefront-stories"
      | "storefront-cta"
      | "growthPrograms"
      | "fractionalOperators"
      | "systemsOps"
  ) => {
    if (!solutionsData) return;
    setSavingSectionKey(sliceKey);
    try {
      const base = savedSolutionsData || solutionsData;
      let merged: SolutionsGlobalData;
      if (sliceKey === "storefront-marquee" && solutionsData.storefront && base.storefront) {
        merged = {
          ...base,
          storefront: {
            ...base.storefront,
            ecosystemHeading: solutionsData.storefront.ecosystemHeading,
            ecosystemSubtitle: solutionsData.storefront.ecosystemSubtitle,
            row1Logos: solutionsData.storefront.row1Logos,
            row2Logos: solutionsData.storefront.row2Logos,
          },
        };
      } else if (
        sliceKey === "storefront-journey" &&
        solutionsData.storefront &&
        base.storefront
      ) {
        merged = {
          ...base,
          storefront: {
            ...base.storefront,
            journeyHeadline: solutionsData.storefront.journeyHeadline,
            journeySubtitle: solutionsData.storefront.journeySubtitle,
            journeyPhases: solutionsData.storefront.journeyPhases,
          },
        };
      } else if (
        sliceKey === "storefront-stories" &&
        solutionsData.storefront &&
        base.storefront
      ) {
        merged = {
          ...base,
          storefront: {
            ...base.storefront,
            testimonialsHeading: solutionsData.storefront.testimonialsHeading,
            testimonialsSubheading: solutionsData.storefront.testimonialsSubheading,
            stories: solutionsData.storefront.stories,
          },
        };
      } else if (
        sliceKey === "storefront-cta" &&
        solutionsData.storefront &&
        base.storefront
      ) {
        merged = {
          ...base,
          storefront: {
            ...base.storefront,
            closingCta: solutionsData.storefront.closingCta,
          },
        };
      } else {
        merged = {
          ...base,
          [sliceKey]: solutionsData[sliceKey as keyof SolutionsGlobalData],
        };
      }
      await persistGlobalKey("solutions_data", merged);
      setSavedSolutionsData(merged);
      await refreshAuditLogs();
      showToast("✓ Saved live section!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save section.");
    } finally {
      setSavingSectionKey(null);
    }
  };

  const handleCreateCareerRole = async (
    payload: Omit<AdminCareerRoleItem, "id" | "slug">
  ): Promise<AdminCareerRoleItem | null> => {
    try {
      const res = await fetch("/api/admin/careers/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.role) {
        showToast(data.error || "Failed to create role.");
        return null;
      }
      setCareerRoles((prev) => [...prev, data.role as AdminCareerRoleItem]);
      await refreshAuditLogs();
      showToast(`✓ Created open role "${data.role.title}"!`);
      return data.role as AdminCareerRoleItem;
    } catch {
      showToast("Network error while creating role.");
      return null;
    }
  };

  const handleUpdateCareerRole = async (
    id: string,
    payload: Partial<AdminCareerRoleItem>
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/admin/careers/roles/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.role) {
        showToast(data.error || "Failed to update role.");
        return false;
      }
      setCareerRoles((prev) =>
        prev.map((r) => (r.id === id ? (data.role as AdminCareerRoleItem) : r))
      );
      await refreshAuditLogs();
      showToast(`✓ Saved role "${data.role.title}"!`);
      return true;
    } catch {
      showToast("Network error while updating role.");
      return false;
    }
  };

  const handleDeleteCareerRole = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/admin/careers/roles/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Failed to delete role.");
        return false;
      }
      setCareerRoles((prev) => prev.filter((r) => r.id !== id));
      await refreshAuditLogs();
      showToast("✓ Deleted career role.");
      return true;
    } catch {
      showToast("Network error while deleting role.");
      return false;
    }
  };

  const handleSavePartnersSection = async () => {
    if (!partnersRegistry) return;
    setSavingSectionKey("partners-registry");
    try {
      await persistGlobalKey("partners_registry", partnersRegistry);
      setSavedPartnersRegistry(partnersRegistry);
      await refreshAuditLogs();
      showToast("✓ Saved Partner Logos & Dossiers!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save partners.");
    } finally {
      setSavingSectionKey(null);
    }
  };

  const handleSaveHeaderAndFooter = async (): Promise<boolean> => {
    setIsSavingCms(true);
    try {
      const [headRes, footRes] = await Promise.all([
        fetch("/api/admin/globals/global_header", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(headerConfig),
        }),
        fetch("/api/admin/globals/global_footer", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(footerConfig),
        }),
      ]);
      if (!headRes.ok || !footRes.ok) {
        showToast("Failed to save global header & footer.");
        return false;
      }
      setSavedHeaderConfig(headerConfig);
      setSavedFooterConfig(footerConfig);
      await refreshAuditLogs();
      showToast("✓ Global Header & Footer saved to database!");
      return true;
    } catch {
      showToast("Network error while saving global settings.");
      return false;
    } finally {
      setIsSavingCms(false);
    }
  };

  const handleSaveAnnouncement = async (): Promise<boolean> => {
    setIsSavingCms(true);
    try {
      const res = await fetch("/api/admin/globals/announcement_strip", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(announcementConfig),
      });
      if (!res.ok) {
        showToast("Failed to save announcement strip.");
        return false;
      }
      setSavedAnnouncementConfig(announcementConfig);
      await refreshAuditLogs();
      showToast("✓ Homepage Announcement Strip saved to database!");
      return true;
    } catch {
      showToast("Network error while saving announcement.");
      return false;
    } finally {
      setIsSavingCms(false);
    }
  };

  const handleSaveResources = async (): Promise<boolean> => {
    setIsSavingCms(true);
    try {
      const [resourcesRes, spotlightRes] = await Promise.all([
        fetch("/api/admin/resources", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            blogs,
            episodes,
            caseStudies,
            webinars,
            events,
            news,
          }),
        }),
        fetch("/api/admin/globals/resource_spotlight", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(resourceSpotlightConfig),
        }),
      ]);

      const resourcesPage = pagesContent.find((p) => p.id === "page-resources");
      let savedResourcesPage = resourcesPage;
      if (resourcesPage) {
        const pageRes = await fetch(
          `/api/admin/pages/${encodeURIComponent(resourcesPage.id)}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: resourcesPage.title,
              heroEyebrow: resourcesPage.heroEyebrow ?? null,
              heroTitle: resourcesPage.heroTitle,
              heroSubtitle: resourcesPage.heroSubtitle,
              metaDescription: resourcesPage.metaDescription,
              status: resourcesPage.status,
              sections: resourcesPage.sections,
            }),
          }
        );
        if (!pageRes.ok) {
          showToast("Failed to save Resources page settings.");
          return false;
        }
        const pageData = await pageRes.json().catch(() => ({}));
        if (pageData.page) {
          savedResourcesPage = pageData.page;
          setPagesContent((prev) =>
            prev.map((p) => (p.id === "page-resources" ? pageData.page : p))
          );
        }
      }

      if (!resourcesRes.ok || !spotlightRes.ok) {
        showToast("Failed to publish Resources Studio changes.");
        return false;
      }

      if (savedResourcesPage) {
        setSavedPagesContent((prev) =>
          prev.map((p) => (p.id === "page-resources" ? savedResourcesPage! : p))
        );
      }

      await refreshAuditLogs();
      showToast("✓ Resources Hub, Stage Content & Spotlight saved to database!");
      return true;
    } catch {
      showToast("Network error while saving resources.");
      return false;
    } finally {
      setIsSavingCms(false);
    }
  };

  // Resources Channels Item Handlers
  const handleAddBlog = (customItem?: BlogItem) => {
    const newBlog: BlogItem = customItem || {
      id: `blog-${Date.now().toString().slice(-4)}`,
      title: "New Cloud GTM Article",
      slug: `new-article-${Date.now().toString().slice(-4)}`,
      category: "AWS Marketplace",
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      readTime: "5 min read",
      author: "Jen Dawson",
      image: "/media/defaults/resource-cover.jpg",
      summary: "Add a concise summary explaining key takeaways for SaaS ISVs...",
      takeaways: ["Key action point 1", "Strategic milestone 2"],
      contentParagraphs: ["Enter full narrative body copy here..."],
    };
    setBlogs((prev) => [newBlog, ...prev]);
    showToast(`Added article: "${newBlog.title}"`);
    logAuditEvent(
      "CONTENT_UPDATE",
      "Page Content",
      "/resources (Blog)",
      `Added blog article "${newBlog.title}"`
    );
  };
  const handleDeleteBlog = (id: string) => {
    setBlogs((prev) => prev.filter((b) => b.id !== id));
    showToast("Deleted blog article");
  };
  const handleUpdateBlog = (id: string, field: keyof BlogItem, value: unknown) => {
    setBlogs((prev) => prev.map((b) => (b.id === id ? { ...b, [field]: value } : b)));
  };

  const handleAddEpisode = (customItem?: ShowEpisode) => {
    const newEp: ShowEpisode = customItem || {
      id: `ep-${Date.now().toString().slice(-4)}`,
      episodeNumber: `Episode 0${episodes.length + 1}`,
      title: "New Episode: Hyperscaler Sales Motion",
      duration: "18:45",
      youtubeId: "dQw4w9WgXcQ",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      description: "Executive discussion on scaling co-sell pipeline...",
      tag: "Co-Sell",
    };
    setEpisodes((prev) => [newEp, ...prev]);
    showToast(`Added show episode: "${newEp.title}"`);
    logAuditEvent(
      "CONTENT_UPDATE",
      "Page Content",
      "/resources (The Show)",
      `Added show episode "${newEp.title}"`
    );
  };
  const handleDeleteEpisode = (id: string) => {
    setEpisodes((prev) => prev.filter((e) => e.id !== id));
    showToast("Deleted show episode");
  };
  const handleUpdateEpisode = (id: string, field: keyof ShowEpisode, value: unknown) => {
    setEpisodes((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  };

  const handleAddCaseStudy = (customItem?: CaseStudyItem) => {
    const newCase: CaseStudyItem = customItem || {
      id: `case-${Date.now().toString().slice(-4)}`,
      client: "New ISV Client",
      title: "Generated $3.5M in Cloud Marketplace Pipeline",
      badge: "AWS Co-Sell Acceleration",
      logo: "/media/logos/cloud/aws.svg",
      situation: "Initial situation and challenges...",
      challenge: "Key roadblocks in marketplace operations...",
      solution: "Hands-on operator execution...",
      benefits: "Predictable revenue pipeline...",
      results: [
        { num: "$3.5M", label: "Co-sell Pipeline" },
        { num: "45 Days", label: "Launch Window" },
      ],
    };
    setCaseStudies((prev) => [newCase, ...prev]);
    showToast(`Added case study for "${newCase.client}"`);
    logAuditEvent(
      "CONTENT_UPDATE",
      "Page Content",
      "/resources (Case Studies)",
      `Added case study "${newCase.title}" for ${newCase.client}`
    );
  };
  const handleDeleteCaseStudy = (id: string) => {
    setCaseStudies((prev) => prev.filter((c) => c.id !== id));
    showToast("Deleted case study");
  };
  const handleUpdateCaseStudy = (
    id: string,
    field: keyof CaseStudyItem,
    value: unknown
  ) => {
    setCaseStudies((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const handleAddWebinar = (customItem?: WebinarItem) => {
    const newWebinar: WebinarItem = customItem || {
      id: `webinar-${Date.now().toString().slice(-4)}`,
      title: "Executive Masterclass: Accelerating Cloud Co-Sell",
      duration: "45 Mins",
      tag: "Strategy",
      speaker: "Jen Dawson",
      role: "Founder & Cloud Alliance Lead",
      youtubeId: "dQw4w9WgXcQ",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      description: "Live interactive breakdown of cloud marketplace private offers...",
      keyTakeaways: ["Key private offer insight", "Hyperscaler co-sell alignment"],
    };
    setWebinars((prev) => [newWebinar, ...prev]);
    showToast(`Added webinar: "${newWebinar.title}"`);
    logAuditEvent(
      "CONTENT_UPDATE",
      "Page Content",
      "/resources (Webinars)",
      `Added webinar "${newWebinar.title}"`
    );
  };
  const handleDeleteWebinar = (id: string) => {
    setWebinars((prev) => prev.filter((w) => w.id !== id));
    showToast("Deleted webinar");
  };
  const handleUpdateWebinar = (id: string, field: keyof WebinarItem, value: unknown) => {
    setWebinars((prev) =>
      prev.map((w) => (w.id === id ? { ...w, [field]: value } : w))
    );
  };

  const handleAddEvent = (customItem?: EventItem) => {
    const newEvent: EventItem = customItem || {
      id: `event-${Date.now().toString().slice(-4)}`,
      title: "AWS Summit Global",
      date: "Fall 2026",
      location: "San Francisco, CA",
      venue: "Moscone Center · Booth #320",
      description: "Meet the SaaSNova executive operator team in person...",
      tag: "Hyperscaler Summit",
      isUpcoming: true,
      rsvpUrl: "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws",
    };
    setEvents((prev) => [newEvent, ...prev]);
    showToast(`Added event: "${newEvent.title}"`);
    logAuditEvent(
      "CONTENT_UPDATE",
      "Page Content",
      "/resources (Events)",
      `Added event "${newEvent.title}"`
    );
  };
  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
    showToast("Deleted event");
  };
  const handleUpdateEvent = (id: string, field: keyof EventItem, value: unknown) => {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, [field]: value } : ev))
    );
  };

  const handleAddNews = (customItem?: NewsItem) => {
    const newNews: NewsItem = customItem || {
      id: `news-${Date.now().toString().slice(-4)}`,
      title: "SaaSNova Announces Strategic Hyperscaler Milestone",
      category: "Press Release",
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      location: "Austin, TX",
      summary: "Official announcement details and syndicate links...",
      image: "/media/defaults/resource-cover.jpg",
      url: "https://linkedin.com/company/saasnova",
    };
    setNews((prev) => [newNews, ...prev]);
    showToast(`Added press release: "${newNews.title}"`);
    logAuditEvent(
      "CONTENT_UPDATE",
      "Page Content",
      "/resources (News)",
      `Added news/press release "${newNews.title}"`
    );
  };
  const handleDeleteNews = (id: string) => {
    setNews((prev) => prev.filter((n) => n.id !== id));
    showToast("Deleted press release");
  };
  const handleUpdateNews = (id: string, field: keyof NewsItem, value: unknown) => {
    setNews((prev) => prev.map((n) => (n.id === id ? { ...n, [field]: value } : n)));
  };

  // Enquiries & Careers Mutations
  const handleUpdateCalendly = async (
    bookingId: string,
    updates: { status?: CalendlyStatus; notes?: string }
  ) => {
    setCalendlyBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, ...updates } : b))
    );
    try {
      const res = await fetch(`/api/admin/calendly/${encodeURIComponent(bookingId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await refreshAuditLogs();
        showToast(
          updates.status
            ? `Call status updated to ${updates.status}`
            : "Saved call notes"
        );
      } else {
        showToast("Failed to update Calendly booking.");
      }
    } catch {
      showToast("Network error updating Calendly booking.");
    }
  };

  const handleDeleteCalendly = async (bookingId: string) => {
    try {
      const res = await fetch(`/api/admin/calendly/${encodeURIComponent(bookingId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCalendlyBookings((prev) => prev.filter((b) => b.id !== bookingId));
        await refreshAuditLogs();
        showToast("Deleted Calendly booking.");
      } else {
        showToast("Failed to delete Calendly booking.");
      }
    } catch {
      showToast("Network error deleting booking.");
    }
  };

  const handleUpdateLead = async (
    leadId: string,
    updates: { status?: LeadStatus; notes?: string }
  ) => {
    setLeads((prev) =>
      prev.map((lead) => (lead.id === leadId ? { ...lead, ...updates } : lead))
    );
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await refreshAuditLogs();
        showToast(
          updates.status
            ? `Lead status updated to ${updates.status}`
            : "Saved enquiry notes"
        );
      } else {
        showToast("Failed to update lead.");
      }
    } catch {
      showToast("Network error updating lead.");
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== leadId));
        await refreshAuditLogs();
        showToast("Deleted service enquiry.");
      } else {
        showToast("Failed to delete service enquiry.");
      }
    } catch {
      showToast("Network error deleting service enquiry.");
    }
  };

  const handleUpdateTicket = async (
    ticketId: string,
    updates: {
      status?: TicketStatus;
      priority?: TicketPriority;
      assignedTo?: string | null;
    }
  ) => {
    setTickets((prev) =>
      prev.map((tick) =>
        tick.id === ticketId
          ? {
              ...tick,
              ...(updates.status ? { status: updates.status } : {}),
              ...(updates.priority ? { priority: updates.priority } : {}),
              ...(updates.assignedTo !== undefined
                ? { assignedTo: updates.assignedTo ?? undefined }
                : {}),
            }
          : tick
      )
    );
    try {
      const res = await fetch(`/api/admin/tickets/${encodeURIComponent(ticketId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await refreshAuditLogs();
        showToast("Support ticket updated.");
      } else {
        showToast("Failed to update support ticket.");
      }
    } catch {
      showToast("Network error updating ticket.");
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    try {
      const res = await fetch(`/api/admin/tickets/${encodeURIComponent(ticketId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setTickets((prev) => prev.filter((t) => t.id !== ticketId));
        await refreshAuditLogs();
        showToast("Deleted support ticket.");
      } else {
        showToast("Failed to delete support ticket.");
      }
    } catch {
      showToast("Network error deleting support ticket.");
    }
  };

  const handleUpdatePartnerStatus = async (
    partnerId: string,
    status: PartnerRegistrationItem["status"]
  ) => {
    setPartners((prev) =>
      prev.map((p) => (p.id === partnerId ? { ...p, status } : p))
    );
    try {
      const res = await fetch(`/api/admin/partners/${encodeURIComponent(partnerId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await refreshAuditLogs();
        showToast(`Partner request marked ${status}`);
      } else {
        showToast("Failed to update partner status.");
      }
    } catch {
      showToast("Network error updating partner.");
    }
  };

  const handleDeletePartner = async (partnerId: string) => {
    try {
      const res = await fetch(`/api/admin/partners/${encodeURIComponent(partnerId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPartners((prev) => prev.filter((p) => p.id !== partnerId));
        await refreshAuditLogs();
        showToast("Deleted partner request.");
      } else {
        showToast("Failed to delete partner request.");
      }
    } catch {
      showToast("Network error deleting partner request.");
    }
  };

  const handleUpdateSubscriberStatus = async (
    subscriberId: string,
    status: NewsletterSubscriberItem["status"]
  ) => {
    setSubscribers((prev) =>
      prev.map((s) => (s.id === subscriberId ? { ...s, status } : s))
    );
    try {
      const res = await fetch(
        `/api/admin/subscribers/${encodeURIComponent(subscriberId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );
      if (res.ok) {
        await refreshAuditLogs();
        showToast(`Subscriber updated to ${status}`);
      } else {
        showToast("Failed to update subscriber.");
      }
    } catch {
      showToast("Network error updating subscriber.");
    }
  };

  const handleDeleteSubscriber = async (subscriberId: string) => {
    try {
      const res = await fetch(
        `/api/admin/subscribers/${encodeURIComponent(subscriberId)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setSubscribers((prev) => prev.filter((s) => s.id !== subscriberId));
        await refreshAuditLogs();
        showToast("Removed subscriber.");
      } else {
        showToast("Failed to remove subscriber.");
      }
    } catch {
      showToast("Network error removing subscriber.");
    }
  };

  const handleUpdateCareerApplication = async (
    appId: string,
    updates: { status?: CareerApplicationStatus; notes?: string }
  ) => {
    setCareerApplications((prev) =>
      prev.map((app) => (app.id === appId ? { ...app, ...updates } : app))
    );
    try {
      const res = await fetch(`/api/admin/careers/${encodeURIComponent(appId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await refreshAuditLogs();
        showToast(
          updates.status
            ? `Candidate status updated to ${updates.status}`
            : "Saved reviewer notes"
        );
      } else {
        showToast("Failed to update candidate application.");
      }
    } catch {
      showToast("Network error updating application.");
    }
  };

  const handleDeleteCareerApplication = async (appId: string) => {
    try {
      const res = await fetch(`/api/admin/careers/${encodeURIComponent(appId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCareerApplications((prev) => prev.filter((a) => a.id !== appId));
        await refreshAuditLogs();
        showToast("Deleted candidate application.");
      } else {
        showToast("Failed to delete application.");
      }
    } catch {
      showToast("Network error deleting application.");
    }
  };

  // RAG Handlers
  const handleTriggerReindex = async () => {
    setIsIndexing(true);
    setRagState((prev) => ({
      ...prev,
      crawlerStatus: "crawling",
      vectorDbStatus: "indexing",
    }));

    try {
      const res = await fetch("/api/admin/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reindex" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Reindex failed");
      if (data.rag) setRagState(data.rag);
      await refreshAuditLogs();
      showToast(`✓ Knowledge re-indexed (${data.fileCount || 0} files).`);
    } catch (error) {
      setRagState((prev) => ({
        ...prev,
        crawlerStatus: "idle",
        vectorDbStatus: "stale",
      }));
      showToast(error instanceof Error ? error.message : "Reindex failed.");
    } finally {
      setIsIndexing(false);
    }
  };

  const handleUploadKnowledgeDoc = async (file?: File | null): Promise<boolean> => {
    if (!knowledgeTitle.trim() || (!file && !knowledgeContent.trim())) {
      showToast("Title and document file or content are required.");
      return false;
    }
    setIsUploadingKnowledge(true);
    try {
      const res = file
        ? await fetch("/api/admin/rag", {
            method: "POST",
            body: (() => {
              const fd = new FormData();
              fd.append("action", "upload");
              fd.append("title", knowledgeTitle.trim());
              fd.append("filename", knowledgeFilename.trim() || file.name);
              fd.append("file", file);
              return fd;
            })(),
          })
        : await fetch("/api/admin/rag", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "upload",
              title: knowledgeTitle.trim(),
              filename: knowledgeFilename.trim() || "company-doc.md",
              content: knowledgeContent,
              contentType: "text/markdown",
            }),
          });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Upload failed");
      if (data.rag) setRagState(data.rag);
      setKnowledgeTitle("");
      setKnowledgeFilename("company-overview.md");
      setKnowledgeContent("");
      await refreshAuditLogs();
      showToast("✓ Document uploaded and queued for Bedrock Knowledge Base.");
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Upload failed.");
      return false;
    } finally {
      setIsUploadingKnowledge(false);
    }
  };

  const handleDeleteKnowledgeDoc = async (docId: string) => {
    try {
      const res = await fetch(`/api/admin/rag/${encodeURIComponent(docId)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to remove document");
      if (data.rag) setRagState(data.rag);
      await refreshAuditLogs();
      showToast("Removed document from bot knowledge.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Delete failed.");
    }
  };

  const handleUpdateChatSessionTriage = async (
    sessionDbId: string,
    updates: { reviewStatus?: ChatSessionReviewStatus; reviewNotes?: string }
  ) => {
    setChatSessions((prev) =>
      prev.map((s) =>
        s.id === sessionDbId
          ? {
              ...s,
              ...(updates.reviewStatus ? { reviewStatus: updates.reviewStatus } : {}),
              ...(updates.reviewNotes !== undefined
                ? { reviewNotes: updates.reviewNotes }
                : {}),
            }
          : s
      )
    );
    try {
      const res = await fetch(
        `/api/admin/chat-sessions/${encodeURIComponent(sessionDbId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        }
      );
      if (res.ok) {
        await refreshAuditLogs();
        showToast(
          updates.reviewStatus
            ? `Session marked ${updates.reviewStatus.replace("_", " ")}`
            : "Saved session notes"
        );
      } else {
        showToast("Failed to save session update.");
      }
    } catch {
      showToast("Network error updating session.");
    }
  };

  const handleDeleteChatSession = async (sessionDbId: string) => {
    try {
      const res = await fetch(
        `/api/admin/chat-sessions/${encodeURIComponent(sessionDbId)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setChatSessions((prev) => prev.filter((s) => s.id !== sessionDbId));
        setSelectedChatSession((prev) =>
          prev?.id === sessionDbId ? null : prev
        );
        await refreshAuditLogs();
        showToast("Deleted chat session.");
      } else {
        showToast("Failed to delete chat session.");
      }
    } catch {
      showToast("Network error deleting session.");
    }
  };

  // CSV Export
  const handleExportCSV = (data: object[], filename: string) => {
    if (!data.length) return;
    const firstRow = data[0] as Record<string, unknown>;
    const headers = Object.keys(firstRow).join(",");
    const rows = data.map((obj) =>
      Object.values(obj as Record<string, unknown>)
        .map((val) => `"${String(val ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${filename}.csv`);
  };

  const mediaUsageSources = useMemo(
    () => [
      { label: "Global Header", data: headerConfig },
      { label: "Global Footer", data: footerConfig },
      { label: "About Us", data: aboutPageData },
      { label: "Partners Registry", data: partnersRegistry },
      { label: "Home Testimonials", data: homeTestimonials },
      { label: "Home Execution Engine", data: homeExecutionEngine },
      { label: "Home Solutions Hub", data: homeSolutionsHub },
      { label: "Home Storefront", data: homeStorefront },
      { label: "Final CTA", data: finalCta },
      { label: "Solutions Catalog", data: solutionsData },
    ],
    [
      headerConfig,
      footerConfig,
      aboutPageData,
      partnersRegistry,
      homeTestimonials,
      homeExecutionEngine,
      homeSolutionsHub,
      homeStorefront,
      finalCta,
      solutionsData,
    ]
  );

  const handleMediaAssetCreated = (asset: MediaAssetItem) => {
    setMediaAssets((prev) => [asset, ...prev]);
    void refreshAuditLogs();
  };

  const handleMediaAssetUpdated = (
    asset: MediaAssetItem,
    replacedRefsCount: number
  ) => {
    setMediaAssets((prev) =>
      prev.map((item) => (item.id === asset.id ? asset : item))
    );
    if (replacedRefsCount > 0) {
      void loadBootstrapData();
    } else {
      void refreshAuditLogs();
    }
  };

  const handleMediaAssetDeleted = (assetId: string) => {
    setMediaAssets((prev) => prev.filter((item) => item.id !== assetId));
    void refreshAuditLogs();
  };

  // Derived Counts & Workspace Grouping
  const activeWorkspace = getWorkspaceGroup(activeTab);
  const notificationCounts = useMemo(() => {
    const calendly = calendlyBookings.filter((b) => b.status === "scheduled").length;
    const leadsCount = leads.filter((l) => l.status === "new").length;
    const support = tickets.filter((t) => t.status === "open").length;
    const partnersCount = partners.filter((p) => p.status === "pending").length;
    const careers = careerApplications.filter((a) => a.status === "new").length;
    return {
      calendly,
      leads: leadsCount,
      support,
      partners: partnersCount,
      careers,
      total: calendly + leadsCount + support + partnersCount + careers,
    };
  }, [calendlyBookings, leads, tickets, partners, careerApplications]);

  const inboxNotifications = useMemo<InboxNotificationItem[]>(() => {
    const items: InboxNotificationItem[] = [];
    for (const b of calendlyBookings) {
      if (b.status !== "scheduled") continue;
      const sourceLabel =
        b.sourcePage === "/"
          ? "Home Page"
          : b.sourcePage.replace(/^\//, "").replace(/\//g, " · ") || "Website";
      items.push({
        id: `cal-${b.id}`,
        recordId: b.id,
        kind: "calendly",
        title: `${b.inviteeName} (${b.company})`,
        subtitle: b.scheduledTime,
        detail: `${b.sessionType} · ${sourceLabel}`,
        createdAtIso: b.createdAtIso || "",
      });
    }
    for (const l of leads) {
      if (l.status !== "new") continue;
      items.push({
        id: `lead-${l.id}`,
        recordId: l.id,
        kind: "leads",
        title: `${l.firstName} ${l.lastName} · ${l.company}`,
        subtitle: `${l.targetCloud} · ${l.serviceInterest}`,
        detail: l.message,
        createdAtIso: l.createdAtIso || "",
      });
    }
    for (const t of tickets) {
      if (t.status !== "open") continue;
      items.push({
        id: `tick-${t.id}`,
        recordId: t.id,
        kind: "support",
        title: `${t.ticketNumber} · ${t.company}`,
        subtitle: `${t.category} (${t.priority})`,
        detail: t.message,
        createdAtIso: t.createdAtIso || "",
      });
    }
    for (const p of partners) {
      if (p.status !== "pending") continue;
      items.push({
        id: `part-${p.id}`,
        recordId: p.id,
        kind: "partners",
        title: `${p.name} · ${p.company}`,
        subtitle: `${p.cloudEcosystem} · ${p.focusArea}`,
        detail: p.message || p.orgType,
        createdAtIso: p.createdAtIso || "",
      });
    }
    for (const app of careerApplications) {
      if (app.status !== "new") continue;
      items.push({
        id: `car-${app.id}`,
        recordId: app.id,
        kind: "careers",
        title: `${app.firstName} ${app.lastName}`,
        subtitle: app.roleTitle,
        detail: app.location || app.email,
        createdAtIso: app.createdAtIso || "",
      });
    }
    return items.sort(
      (a, b) => Date.parse(b.createdAtIso) - Date.parse(a.createdAtIso)
    );
  }, [calendlyBookings, leads, tickets, partners, careerApplications]);

  const seenNotificationSet = useMemo(
    () => new Set(seenNotificationIds),
    [seenNotificationIds]
  );

  const unreadNotifications = useMemo(
    () =>
      inboxNotifications.filter((item) => !seenNotificationSet.has(item.id)),
    [inboxNotifications, seenNotificationSet]
  );

  const unreadCounts = useMemo(() => {
    let calendly = 0;
    let leadsCount = 0;
    let support = 0;
    let partnersCount = 0;
    let careers = 0;
    for (const item of unreadNotifications) {
      if (item.kind === "calendly") calendly++;
      else if (item.kind === "leads") leadsCount++;
      else if (item.kind === "support") support++;
      else if (item.kind === "partners") partnersCount++;
      else if (item.kind === "careers") careers++;
    }
    return {
      calendly,
      leads: leadsCount,
      support,
      partners: partnersCount,
      careers,
      enquiries: calendly + leadsCount + support + partnersCount,
      total: unreadNotifications.length,
    };
  }, [unreadNotifications]);

  const handleSelectNotification = (item: InboxNotificationItem) => {
    void markNotificationsSeen([item.id]);
    if (item.kind === "careers") {
      setFocusedCareerId(item.recordId);
      requestTabChange("careers");
      return;
    }
    setFocusedEnquiry({ subTab: item.kind, id: item.recordId });
    requestTabChange(item.kind);
  };

  const enquiriesSubTab: EnquiriesSubTab =
    activeTab === "calendly" ||
    activeTab === "leads" ||
    activeTab === "support" ||
    activeTab === "partners" ||
    activeTab === "subscribers"
      ? activeTab
      : "calendly";

  const resourcesSubTab: ResourcesMediaSubTab =
    activeTab === "announcements"
      ? "announcements"
      : activeTab === "assets"
      ? "assets"
      : "channels";

  const aiSubTab: AiSubTab =
    activeTab === "chat-logs"
      ? "chat-logs"
      : activeTab === "chat-leads"
      ? "chat-leads"
      : activeTab === "rag-indexer"
      ? "rag-indexer"
      : "ai-analytics";

  const workspaceBreadcrumb = useMemo(() => {
    switch (activeWorkspace) {
      case "overview":
        return "Overview";
      case "content":
        return `Site Content / ${activeTitle}`;
      case "resources-media":
        return activeTab === "announcements"
          ? "Resources & Media / Announcements"
          : activeTab === "assets"
          ? "Resources & Media / Media Vault"
          : "Resources & Media / Channels";
      case "enquiries":
        return `Enquiries / ${
          enquiriesSubTab === "calendly"
            ? "Calendly Calls"
            : enquiriesSubTab === "leads"
            ? "Service Enquiries"
            : enquiriesSubTab === "support"
            ? "Support Tickets"
            : enquiriesSubTab === "partners"
            ? "Partnerships"
            : "Subscribers"
        }`;
      case "careers":
        return "Career Applications";
      case "ai":
        return activeTab === "chat-logs"
          ? "AI & Knowledge / Chatbot Sessions"
          : activeTab === "chat-leads"
          ? "AI & Knowledge / Chatbot Leads"
          : activeTab === "rag-indexer"
          ? "AI & Knowledge / Knowledge Base"
          : "AI & Knowledge / Analytics & Insights";
      case "audit-logs":
        return "Audit Logs";
    }
  }, [activeWorkspace, activeTitle, activeTab, enquiriesSubTab]);

  // ── Auth Gates ──
  if (isAuthChecking) {
    return (
      <div className="min-h-screen w-full bg-[#F5F7FB] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-[#008BF8] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-medium text-slate-500">Verifying session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLoginView onLoginSuccess={handleLoginSuccess} />;
  }

  const navItems: {
    id: WorkspaceGroup;
    label: string;
    targetTab: AdminTab;
    icon: typeof LayoutDashboard;
    badge?: number;
    hasUnsavedDot?: boolean;
  }[] = [
    {
      id: "overview",
      label: "Overview",
      targetTab: "overview",
      icon: LayoutDashboard,
    },
    {
      id: "content",
      label: "Site Content",
      targetTab: "content",
      icon: FileText,
      hasUnsavedDot: dirtyPageIds.size > 0,
    },
    {
      id: "resources-media",
      label: "Resources & Media",
      targetTab: "resources-manager",
      icon: BookOpen,
      hasUnsavedDot: isAnnouncementDirty,
    },
    {
      id: "enquiries",
      label: "Enquiries",
      targetTab: "calendly",
      icon: Inbox,
      badge: unreadCounts.enquiries,
    },
    {
      id: "careers",
      label: "Careers",
      targetTab: "careers",
      icon: Briefcase,
      badge: unreadCounts.careers,
    },
    {
      id: "ai",
      label: "AI & Knowledge",
      targetTab: "ai-analytics",
      icon: Brain,
    },
    {
      id: "audit-logs",
      label: "Audit Logs",
      targetTab: "audit-logs",
      icon: ShieldCheck,
    },
  ];

  const operatorName = currentOperator?.fullName || "Operator";
  const operatorRole = currentOperator?.role || "";

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#070D1E] border-r border-slate-800/90 select-none">
      {/* Brand Header */}
      <div className="h-14 px-5 border-b border-slate-800/80 flex items-center justify-between shrink-0">
        <Link href="/" className="flex items-center">
          <Image
            src="/logo-white.png"
            alt="SaaSNova"
            width={120}
            height={30}
            priority
            className="h-6 w-auto object-contain"
          />
        </Link>
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#008BF8]/15 text-[#38BDF8] border border-[#008BF8]/30">
          Admin
        </span>
      </div>

      {/* Consolidated 6-Workspace Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeWorkspace === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => requestTabChange(item.targetTab)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-[13px] transition cursor-pointer ${
                isActive
                  ? "bg-[#008BF8]/18 text-white font-semibold border-l-2 border-[#008BF8]"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/6 font-medium"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-[#38BDF8]" : "text-slate-400"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {item.hasUnsavedDot && (
                  <span
                    className="w-2 h-2 rounded-full bg-amber-400"
                    title="Unsaved CMS edits"
                  />
                )}
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="min-w-5 h-5 px-1.5 flex items-center justify-center rounded-full bg-[#FA0F9C] text-white text-[10.5px] font-bold leading-none">
                    {item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Operator Footer */}
      <div className="p-3.5 border-t border-slate-800/80 bg-[#050916] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative shrink-0">
            <Image
              src="/media/headshots/jen-dawson-avatar-full.jpg"
              alt={operatorName}
              width={34}
              height={34}
              className="w-8 h-8 rounded-full object-cover border border-slate-700"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-[#050916]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-100 truncate">
              {operatorName}
            </p>
            <p className="text-[10.5px] text-slate-400 truncate capitalize">
              {operatorRole}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={requestSignOut}
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition cursor-pointer shrink-0"
          title="Sign Out"
          aria-label="Sign Out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-full flex overflow-hidden bg-[#F5F7FB] font-sans antialiased text-[#0F1923]">
      {/* Toast Notification (positioned cleanly below top bar to avoid overlap with floating save pill) */}
      {toastMessage && (
        <div className="fixed top-16 right-5 sm:right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0F1923] text-white text-xs font-semibold shadow-xl border border-slate-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block h-full w-64 shrink-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F1923]/30 backdrop-blur-[2px] lg:hidden flex"
          onClick={() => setIsMobileSidebarOpen(false)}
        >
          <div
            className="w-64 h-full bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="h-full flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Soft Cool-Blue Top Bar */}
        <header className="sticky top-0 z-10 shrink-0 bg-[#EDF3FB]/95 backdrop-blur-md border-b border-[#D6E3F3] h-14 px-4 sm:px-6 lg:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:text-[#0F1923] hover:bg-white/70 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 min-w-0 text-xs sm:text-sm">
              <span className="text-slate-500 font-medium hidden sm:inline">Admin</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-[#0F1923] truncate">
                {workspaceBreadcrumb}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <AdminNotificationBell
              counts={notificationCounts}
              unreadCount={unreadNotifications.length}
              notifications={unreadNotifications.slice(0, 12)}
              alertChannelStatus={alertChannelStatus}
              isRefreshing={isRefreshingNotifications}
              onRefresh={() => void refreshNotifications(true)}
              onMarkAllRead={() => {
                void markNotificationsSeen(unreadNotifications.map((n) => n.id));
                showToast("All notifications marked as read");
              }}
              onSelectNotification={handleSelectNotification}
              onOpenEnquiries={() => requestTabChange("leads")}
              onOpenCareers={() => requestTabChange("careers")}
            />
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg border border-slate-200/90 bg-white hover:border-[#008BF8] hover:text-[#008BF8] text-slate-700 text-xs font-semibold transition whitespace-nowrap shadow-2xs"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Live Site</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </Link>
          </div>
        </header>

        {/* Active Workspace Canvas */}
        <div className="flex-1 p-5 sm:p-6 lg:p-7 max-w-7xl w-full mx-auto">
          {activeWorkspace === "overview" && (
            <AdminOverviewView
              operatorName={operatorName}
              pagesContent={pagesContent}
              calendlyBookings={calendlyBookings}
              leads={leads}
              tickets={tickets}
              partners={partners}
              dirtyPageCount={dirtyPageIds.size}
              onNavigateTab={requestTabChange}
            />
          )}

          {activeWorkspace === "content" && (
            <AdminCmsStudioView
              pagesContent={pagesContent}
              selectedPageId={selectedPageId}
              activePage={activePage}
              activeTitle={activeTitle}
              activeSlug={activeSlug}
              activeLiveLink={activeLiveLink}
              dirtyPageIds={dirtyPageIds}
              isActivePageDirty={isActivePageDirty}
              isCoreHeroDirty={isCoreHeroDirty}
              isSavingCms={isSavingCms}
              savingSectionKey={savingSectionKey}
              editableSections={editableSections}
              collapsedSections={collapsedSections}
              headerConfig={headerConfig}
              savedHeaderConfig={savedHeaderConfig}
              footerConfig={footerConfig}
              savedFooterConfig={savedFooterConfig}
              onRequestPageChange={requestPageChange}
              onSaveAll={() => void handleSaveAll()}
              onSaveCoreHero={() => void handleSaveCoreHero()}
              onSaveSection={(sectionId, idx) => void handleSaveSingleSection(sectionId, idx)}
              onSaveFinalCta={() => void handleSaveFinalCtaSection()}
              onSaveAboutSlice={(slice) => void handleSaveAboutSlice(slice)}
              onSaveSolutionsSlice={(slice) => void handleSaveSolutionsSlice(slice)}
              onSavePartnersSection={() => void handleSavePartnersSection()}
              onDiscardPageChanges={handleDiscardPageChanges}
              onUpdateActivePage={(field, value) => handleUpdateActivePage(field, value)}
              onUpdateSection={(idx, field, value) => handleUpdateSection(idx, field, value)}
              onAddBullet={handleAddBullet}
              onUpdateBullet={handleUpdateBullet}
              onDeleteBullet={handleDeleteBullet}
              onAddCard={handleAddCard}
              onUpdateCard={handleUpdateCard}
              onDeleteCard={handleDeleteCard}
              onToggleCollapseSection={toggleCollapseSection}
              onToggleCollapseAll={toggleCollapseAll}
              onExpandSection={expandSection}
              onUpdateHeader={setHeaderConfig}
              onUpdateFooter={setFooterConfig}
              onSaveHeaderAndFooter={() => void handleSaveHeaderAndFooter()}
              onNavigateToChannels={() => requestTabChange("resources-manager")}
              mediaAssets={mediaAssets}
              aboutPageData={aboutPageData}
              savedAboutPageData={savedAboutPageData}
              onUpdateAboutPageData={setAboutPageData}
              solutionsData={solutionsData}
              savedSolutionsData={savedSolutionsData}
              onUpdateSolutionsData={setSolutionsData}
              partnersRegistry={partnersRegistry}
              savedPartnersRegistry={savedPartnersRegistry}
              onUpdatePartnersRegistry={setPartnersRegistry}
              homeTestimonials={homeTestimonials}
              savedHomeTestimonials={savedHomeTestimonials}
              onUpdateHomeTestimonials={setHomeTestimonials}
              homeExecutionEngine={homeExecutionEngine}
              savedHomeExecutionEngine={savedHomeExecutionEngine}
              onUpdateHomeExecutionEngine={setHomeExecutionEngine}
              homeSolutionsHub={homeSolutionsHub}
              savedHomeSolutionsHub={savedHomeSolutionsHub}
              onUpdateHomeSolutionsHub={setHomeSolutionsHub}
              homeStorefront={homeStorefront}
              savedHomeStorefront={savedHomeStorefront}
              onUpdateHomeStorefront={setHomeStorefront}
              finalCta={finalCta}
              savedFinalCta={savedFinalCta}
              onUpdateFinalCta={setFinalCta}
              savedActivePage={savedActivePage}
              careerRoles={careerRoles}
              onCreateCareerRole={handleCreateCareerRole}
              onUpdateCareerRole={handleUpdateCareerRole}
              onDeleteCareerRole={handleDeleteCareerRole}
              onNavigateToMediaVault={() => requestTabChange("assets")}
              isCoreFieldDirty={isCoreFieldDirty}
              isSectionDirty={isSectionDirty}
              isSectionFieldDirty={isSectionFieldDirty}
            />
          )}

          {activeWorkspace === "resources-media" && (
            <AdminResourcesMediaWorkspace
              activeSubTab={resourcesSubTab}
              onSelectSubTab={(sub) =>
                requestTabChange(
                  sub === "announcements"
                    ? "announcements"
                    : sub === "assets"
                    ? "assets"
                    : "resources-manager"
                )
              }
              announcementConfig={announcementConfig}
              isAnnouncementDirty={isAnnouncementDirty}
              onUpdateAnnouncement={setAnnouncementConfig}
              onSaveAnnouncement={() => void handleSaveAnnouncement()}
              onDiscardAnnouncement={() => {
                setAnnouncementConfig(savedAnnouncementConfig);
                showToast("Reverted unsaved announcement edits.");
              }}
              blogs={blogs}
              onAddBlog={handleAddBlog}
              onDeleteBlog={handleDeleteBlog}
              onUpdateBlog={handleUpdateBlog}
              episodes={episodes}
              onAddEpisode={handleAddEpisode}
              onDeleteEpisode={handleDeleteEpisode}
              onUpdateEpisode={handleUpdateEpisode}
              caseStudies={caseStudies}
              onAddCaseStudy={handleAddCaseStudy}
              onDeleteCaseStudy={handleDeleteCaseStudy}
              onUpdateCaseStudy={handleUpdateCaseStudy}
              webinars={webinars}
              onAddWebinar={handleAddWebinar}
              onDeleteWebinar={handleDeleteWebinar}
              onUpdateWebinar={handleUpdateWebinar}
              events={events}
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
              onUpdateEvent={handleUpdateEvent}
              news={news}
              onAddNews={handleAddNews}
              onDeleteNews={handleDeleteNews}
              onUpdateNews={handleUpdateNews}
              onSaveResources={() => void handleSaveResources()}
              pagesContent={pagesContent}
              namedUsageSources={mediaUsageSources}
              mediaAssets={mediaAssets}
              selectedMediaCategory={selectedMediaCategory}
              onSelectMediaCategory={setSelectedMediaCategory}
              onAssetCreated={handleMediaAssetCreated}
              onAssetUpdated={handleMediaAssetUpdated}
              onAssetDeleted={handleMediaAssetDeleted}
              onShowToast={showToast}
            />
          )}

          {activeWorkspace === "enquiries" && (
            <AdminEnquiriesWorkspace
              activeSubTab={enquiriesSubTab}
              onSelectSubTab={(sub) => requestTabChange(sub)}
              calendlyBookings={calendlyBookings}
              leads={leads}
              tickets={tickets}
              partners={partners}
              subscribers={subscribers}
              focusRecord={focusedEnquiry}
              onClearFocusRecord={() => setFocusedEnquiry(null)}
              seenNotificationSet={seenNotificationSet}
              onMarkRecordViewed={(notifId) => void markNotificationsSeen([notifId])}
              isRefreshing={isRefreshingNotifications}
              onRefresh={() => void refreshNotifications(true)}
              onUpdateCalendly={handleUpdateCalendly}
              onDeleteCalendly={handleDeleteCalendly}
              onUpdateLead={handleUpdateLead}
              onDeleteLead={handleDeleteLead}
              onUpdateTicket={handleUpdateTicket}
              onDeleteTicket={handleDeleteTicket}
              onUpdatePartnerStatus={handleUpdatePartnerStatus}
              onDeletePartner={handleDeletePartner}
              onUpdateSubscriberStatus={handleUpdateSubscriberStatus}
              onDeleteSubscriber={handleDeleteSubscriber}
              onExportCSV={handleExportCSV}
              onShowToast={showToast}
            />
          )}

          {activeWorkspace === "careers" && (
            <AdminCareerApplicationsView
              applications={careerApplications}
              focusApplicationId={focusedCareerId}
              onClearFocusApplication={() => setFocusedCareerId(null)}
              seenNotificationSet={seenNotificationSet}
              onMarkRecordViewed={(notifId) => void markNotificationsSeen([notifId])}
              isRefreshing={isRefreshingNotifications}
              onRefresh={() => void refreshNotifications(true)}
              onUpdateApplication={handleUpdateCareerApplication}
              onDeleteApplication={handleDeleteCareerApplication}
              onExportCSV={handleExportCSV}
            />
          )}

          {activeWorkspace === "ai" && (
            <AdminAiWorkspace
              activeSubTab={aiSubTab}
              onSelectSubTab={(sub) => requestTabChange(sub)}
              ragState={ragState}
              isIndexing={isIndexing}
              onTriggerReindex={() => void handleTriggerReindex()}
              onRefreshData={loadRagAndChatData}
              knowledgeTitle={knowledgeTitle}
              onChangeKnowledgeTitle={setKnowledgeTitle}
              knowledgeFilename={knowledgeFilename}
              onChangeKnowledgeFilename={setKnowledgeFilename}
              knowledgeContent={knowledgeContent}
              onChangeKnowledgeContent={setKnowledgeContent}
              isUploadingKnowledge={isUploadingKnowledge}
              onUploadKnowledgeDoc={handleUploadKnowledgeDoc}
              onDeleteKnowledgeDoc={handleDeleteKnowledgeDoc}
              chatSessions={chatSessions}
              selectedChatSession={selectedChatSession}
              onSelectChatSession={setSelectedChatSession}
              onUpdateChatSessionTriage={handleUpdateChatSessionTriage}
              onDeleteChatSession={handleDeleteChatSession}
              leads={leads}
              onUpdateLead={handleUpdateLead}
              onExportCSV={handleExportCSV}
            />
          )}

          {activeWorkspace === "audit-logs" && (
            <AdminAuditLogsView
              logs={auditLogs}
              onRefresh={refreshAuditLogs}
            />
          )}
        </div>
      </main>

      {/* Floating Academy-Style Unsaved Changes Save Bar */}
      {(activeWorkspace === "content" ||
        (activeWorkspace === "resources-media" && resourcesSubTab === "announcements")) && (
        <AdminFloatingSaveBar
          pageTitle={
            activeWorkspace === "content" ? activeTitle : "Homepage Announcement Strip"
          }
          dirty={
            activeWorkspace === "content" ? isActivePageDirty : isAnnouncementDirty
          }
          saving={isSavingCms}
          onSave={
            activeWorkspace === "content" ? handleSaveAll : handleSaveAnnouncement
          }
          onDiscard={() => {
            if (activeWorkspace === "content") {
              handleDiscardPageChanges(selectedPageId);
            } else {
              setAnnouncementConfig(savedAnnouncementConfig);
              showToast("Reverted unsaved announcement edits.");
            }
          }}
        />
      )}

      {/* Soft-Block Unsaved Changes Dialog (Academy Pattern: Keep editing · Discard · Save & leave) */}
      <dialog
        ref={unsavedDialogRef}
        aria-labelledby="unsaved-changes-dialog-title"
        onClose={() => {
          if (unsavedDialogRef.current) {
            unsavedDialogRef.current.returnValue = "";
          }
          setPendingNavigation(null);
        }}
        className="sn-modal m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-200 bg-white p-0 text-[#0F1923] shadow-2xl"
      >
        {pendingNavigation && (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h1
                  id="unsaved-changes-dialog-title"
                  className="text-base font-bold text-[#0F1923]"
                >
                  Unsaved changes
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Save your edits on{" "}
                  <span className="font-semibold text-[#0F1923]">
                    {activeTab === "announcements"
                      ? "Homepage Announcement Strip"
                      : activeTitle}
                  </span>{" "}
                  before leaving, or discard your edits.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                autoFocus
                disabled={isSavingCms}
                onClick={() => {
                  unsavedDialogRef.current?.close();
                  setPendingNavigation(null);
                }}
                className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-[#F5F7FB] text-xs font-semibold text-slate-700 transition cursor-pointer whitespace-nowrap disabled:opacity-50 sm:mr-auto"
              >
                Keep editing
              </button>

              <button
                type="button"
                disabled={isSavingCms}
                onClick={() => {
                  const target = pendingNavigation;
                  if (activeTab === "announcements") {
                    setAnnouncementConfig(savedAnnouncementConfig);
                  } else {
                    handleDiscardPageChanges(selectedPageId);
                  }
                  unsavedDialogRef.current?.close();
                  setPendingNavigation(null);
                  executePendingNavigation(target);
                }}
                className="h-9 px-3.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 transition cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                Discard
              </button>

              <button
                type="button"
                onClick={async () => {
                  const target = pendingNavigation;
                  const savedOk =
                    activeTab === "announcements"
                      ? await handleSaveAnnouncement()
                      : await handleSaveAll();
                  if (!savedOk) return;
                  unsavedDialogRef.current?.close();
                  setPendingNavigation(null);
                  executePendingNavigation(target);
                }}
                disabled={isSavingCms}
                className="h-9 px-4 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold transition cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                {isSavingCms ? "Saving…" : "Save & leave"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
