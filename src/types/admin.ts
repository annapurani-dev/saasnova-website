export type AdminTab =
  | "overview"
  | "content"
  | "announcements"
  | "resources-manager"
  | "assets"
  | "calendly"
  | "leads"
  | "support"
  | "subscribers"
  | "partners"
  | "careers"
  | "ai-analytics"
  | "rag-indexer"
  | "chat-logs"
  | "chat-leads"
  | "audit-logs";

// ─── 1. SITE CONTENT MANAGEMENT SCHEMAS ───
export interface SectionCardItem {
  id: string;
  title: string;
  description: string;
  metric?: string;
  tag?: string;
  link?: string;
  icon?: string;
}

export interface PageSectionItem {
  id: string;
  name: string;
  eyebrow?: string;
  headline?: string;
  subtitle?: string;
  body?: string;
  bullets?: string[];
  ctaText?: string;
  ctaLink?: string;
  imageUrl?: string;
  imageAlt?: string;
  cards?: SectionCardItem[];
  meta?: Record<string, any>;
}

export interface WebsitePageContent {
  id: string;
  slug: string;
  title: string;
  category: "main" | "solution" | "company";
  heroEyebrow?: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText?: string;
  heroCtaLink?: string;
  heroSecondaryCtaText?: string;
  heroSecondaryCtaLink?: string;
  heroImageUrl?: string;
  metaTitle?: string;
  metaDescription: string;
  lastUpdated: string;
  updatedBy: string;
  status: "published" | "draft" | "scheduled";
  sections: PageSectionItem[];
}

// ─── 1B. GLOBAL SITE COMPONENTS & ANNOUNCEMENTS ───
export interface AnnouncementItem {
  id: string;
  badge: string;
  text: string;
  linkText: string;
  linkUrl: string;
  enabled: boolean;
  openInNewTab?: boolean;
}

export interface AnnouncementStripConfig {
  enabled: boolean;
  badge: string;
  text: string;
  linkText: string;
  linkUrl: string;
  activeId?: string;
  items?: AnnouncementItem[];
}

export interface NavChildLink {
  label: string;
  description?: string;
  href: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  hidden?: boolean;
  children?: NavChildLink[];
}

export interface GlobalHeaderConfig {
  logoUrl?: string;
  ctaButtonText: string;
  ctaButtonUrl: string;
  navLinks: NavLinkItem[];
}

export interface GlobalFooterConfig {
  logoUrl?: string;
  cloudLogos?: { name: string; src: string }[];
  tagline: string;
  badgeText: string;
  copyrightText: string;
  newsletterTitle?: string;
  newsletterPlaceholder?: string;
  newsletterCtaText?: string;
  contactEmail?: string;
  contactPhone?: string;
  supportEmail?: string;
  columnHeadings?: {
    solutions?: string;
    company?: string;
  };
  socialLinks: {
    linkedin?: string;
    youtube?: string;
    twitter?: string;
    spotify?: string;
  };
  columnLinks: {
    solutions: { label: string; href: string }[];
    company: { label: string; href: string }[];
    legal: { label: string; href: string }[];
  };
}

export interface ResourceSpotlightConfig {
  enabled: boolean;
  badge: string;
  title: string;
  description: string;
  ctaText: string;
  ctaLink: string;
}

// ─── 2. MEDIA & LOGO VAULT SCHEMAS ───
export type MediaCategory =
  | "client_logos"
  | "cloud_partners"
  | "strategic_alliances"
  | "headshots"
  | "event_media"
  | "brand_badges";

export interface MediaAssetItem {
  id: string;
  name: string;
  category: MediaCategory;
  src: string;
  alt: string;
  fileSize: string;
  dimensions?: string;
  tags: string[];
  uploadedAt: string;
  inUseLocations: string[];
}

// ─── 3. INBOUND LEADS & FORMS SCHEMAS ───
export type CalendlyStatus = "scheduled" | "completed" | "rescheduled" | "cancelled";

export interface CalendlyBookingItem {
  id: string;
  bookingRef: string;
  inviteeName: string;
  inviteeEmail: string;
  company: string;
  sessionType: string;
  scheduledTime: string;
  duration: string;
  sourcePage: string;
  triggerCta: string;
  host: string;
  status: CalendlyStatus;
  meetingUrl: string;
  notes?: string;
  createdAt: string;
  createdAtIso?: string;
}

export type LeadStatus = "new" | "contacted" | "discovery_booked" | "qualified" | "closed";

export interface LeadInquiryItem {
  id: string;
  refCode: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  targetCloud: string;
  marketplaceStatus: string;
  serviceInterest: string;
  message: string;
  submittedAt: string;
  createdAtIso?: string;
  status: LeadStatus;
  notes?: string;
}

export type TicketPriority = "low" | "medium" | "high" | "urgent";
export type TicketStatus = "open" | "in_progress" | "pending_client" | "resolved";

export interface SupportTicketItem {
  id: string;
  ticketNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  category: string;
  priority: TicketPriority;
  message: string;
  submittedAt: string;
  createdAtIso?: string;
  status: TicketStatus;
  assignedTo?: string;
}

export interface NewsletterSubscriberItem {
  id: string;
  email: string;
  sourcePage: string;
  subscribedAt: string;
  createdAtIso?: string;
  status: "active" | "unsubscribed" | "bounced";
}

export interface PartnerRegistrationItem {
  id: string;
  name: string;
  email: string;
  company: string;
  cloudEcosystem: string;
  orgType: string;
  focusArea: string;
  jobTitle?: string;
  division?: string;
  officeLocation?: string;
  referralSource?: string;
  message?: string;
  submittedAt: string;
  createdAtIso?: string;
  status: "pending" | "approved" | "archived";
}

export type CareerApplicationStatus =
  | "new"
  | "reviewing"
  | "shortlisted"
  | "rejected"
  | "hired";

export interface CareerApplicationItem {
  id: string;
  roleId?: string;
  roleTitle: string;
  firstName: string;
  lastName: string;
  email: string;
  linkedinUrl: string;
  location?: string;
  whyRole?: string;
  background?: string;
  status: CareerApplicationStatus;
  notes?: string;
  submittedAt: string;
  createdAtIso?: string;
}

export interface CareerRoleOwnershipGroup {
  title: string;
  bullets: string[];
}

export interface CareerRoleGainItem {
  label: string;
  description: string;
}

export interface AdminCareerRoleItem {
  id: string;
  slug: string;
  code: string;
  shortRegion: string;
  title: string;
  fullTitle: string;
  applyOption: string;
  cardLocation: string;
  detailLocation: string;
  workMode: string;
  ecosystems: ("AWS" | "Azure" | "GCP" | "HubSpot")[];
  cardSummary: string;
  aboutRole: string;
  ownership: CareerRoleOwnershipGroup[];
  whoYouAreIntro?: string;
  whoYouAre: string[];
  whoYouAreOutro?: string;
  workEnvironment?: string[];
  whatYouWillGain: CareerRoleGainItem[];
  howToApply: string;
  accent: "sky" | "pink" | "amber" | "slate";
  status: "published" | "draft" | "scheduled";
  sortOrder: number;
}

export interface InboxNotificationItem {
  id: string;
  recordId: string;
  kind: "calendly" | "leads" | "support" | "partners" | "careers";
  title: string;
  subtitle: string;
  detail: string;
  createdAtIso: string;
}

// ─── 4. SOW RAG KNOWLEDGE BASE & INDEXER SCHEMAS ───
export interface CrawledPageChunk {
  id: string;
  pageUrl: string;
  pageTitle: string;
  chunkIndex: number;
  snippet: string;
  tokenCount: number;
  lastIndexed: string;
}

export interface KnowledgeDocumentItem {
  id: string;
  title: string;
  source: "website" | "company_docs" | "upload";
  s3Key: string;
  pageUrl?: string | null;
  byteSize: number;
  contentType?: string;
  lastSyncedAt?: string | null;
  uploadedBy?: string | null;
}

export interface RAGKnowledgeState {
  totalPages: number;
  indexedPages: number;
  totalChunks: number;
  totalDocuments?: number;
  vectorDbStatus: "synced" | "indexing" | "stale";
  lastIndexedAt: string;
  crawlerStatus: "idle" | "crawling" | "embedding";
  lastError?: string | null;
  bedrockKbId?: string | null;
  chunks: CrawledPageChunk[];
  documents?: KnowledgeDocumentItem[];
}

// ─── 5. AI CHATBOT CONVERSATION LOGS & ANALYTICS SCHEMAS ───
export type ChatSessionReviewStatus = "new" | "reviewed" | "follow_up" | "archived";

export interface ChatActionBadgeItem {
  type?: string;
  label: string;
  href?: string;
  path?: string;
}

export interface ChatMessageItem {
  id: string;
  sender: "visitor" | "bot";
  text: string;
  timestamp: string;
  citations?: string[];
  actions?: ChatActionBadgeItem[];
}

export interface ChatSessionItem {
  id: string;
  sessionId: string;
  visitorId: string;
  visitorName?: string;
  company?: string;
  endReason?: "manual" | "closed" | "inactive" | string;
  feedbackRating?: number;
  feedbackComment?: string;
  startedAt: string;
  endedAt: string;
  durationSeconds?: number;
  pageUri?: string;
  messageCount: number;
  leadCaptured: boolean;
  leadEmail?: string;
  calendlyTriggered: boolean;
  bookedCall?: boolean;
  supportTicketRef?: string;
  visitorLocation?: string;
  reviewStatus?: ChatSessionReviewStatus;
  reviewNotes?: string;
  messages: ChatMessageItem[];
}

export type AnalyticsTimeRange = "7d" | "14d" | "30d" | "all";

export interface UsageSeriesPoint {
  dateKey: string;
  label: string;
  fullDate: string;
  sessions: number;
  messages: number;
  conversions: number;
}

export interface TopicQuestionItem {
  text: string;
  count: number;
  sessionIds: string[];
  hasGap: boolean;
}

export interface RepeatedQuestionPattern {
  id: string;
  canonicalQuestion: string;
  topic: string;
  count: number;
  sharePercent: number;
  sessionIds: string[];
  sampleVariations: string[];
  hasGap: boolean;
}

export interface TopicStatItem {
  topic: string;
  count: number;
  sharePercent: number;
  sessionsCount: number;
  sessionIds: string[];
  groundedCount: number;
  gapCount: number;
  conversions: number;
  topQuestions: TopicQuestionItem[];
}

export interface EntryPageStatItem {
  pageUri: string;
  label: string;
  sessions: number;
  avgMessages: number;
  leads: number;
  calendly: number;
  conversions: number;
  conversionRate: number;
}

export interface CitationStatItem {
  path: string;
  label: string;
  count: number;
  sharePercent: number;
}

export interface ChatAnalyticsSummary {
  dateRangeLabel: string;
  totalSessions: number;
  totalMessages: number;
  visitorMessages: number;
  engagedSessions: number;
  engagedRate: number;
  avgMessagesPerSession: number;
  avgDurationSeconds: number;
  leadCaptureCount: number;
  leadCaptureRate: number;
  calendlyCount: number;
  calendlyRate: number;
  convertedSessions: number;
  combinedConversionRate: number;
  supportTicketCount: number;
  totalBotReplies: number;
  groundedReplies: number;
  groundingRate: number;
  usageSeries: UsageSeriesPoint[];
  repeatedQuestions: RepeatedQuestionPattern[];
  topicBreakdown: TopicStatItem[];
  entryPages: EntryPageStatItem[];
  topCitations: CitationStatItem[];
  knowledgeGaps: RepeatedQuestionPattern[];
}

// ─── 6. AUDIT TRAIL & OPERATOR ACTIVITY LOGS (READ-ONLY) ───
export type AuditActionType =
  | "AUTH_LOGIN"
  | "AUTH_LOGOUT"
  | "CONTENT_UPDATE"
  | "LEAD_STATUS"
  | "ASSET_UPLOAD"
  | "SECURITY_EVENT"
  | "SETTINGS_CHANGE";

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  relativeTime: string;
  operatorEmail: string;
  operatorRole: string;
  actionType: AuditActionType;
  entityType: "Page Content" | "Lead Management" | "Media Vault" | "Authentication" | "Security" | "System";
  targetEntity: string;
  changeSummary: string;
  previousValue?: string;
  newValue?: string;
  ipAddress: string;
  userAgent: string;
  status: "success" | "warning" | "failed";
}
