-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('superadmin', 'editor', 'viewer');

-- CreateEnum
CREATE TYPE "PageCategory" AS ENUM ('main', 'solution', 'company');

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('published', 'draft', 'scheduled');

-- CreateEnum
CREATE TYPE "MediaCategory" AS ENUM ('client_logos', 'cloud_partners', 'strategic_alliances', 'headshots', 'event_media', 'brand_badges');

-- CreateEnum
CREATE TYPE "CalendlyStatus" AS ENUM ('scheduled', 'completed', 'rescheduled', 'cancelled');

-- CreateEnum
CREATE TYPE "LeadStatus" AS ENUM ('new', 'contacted', 'discovery_booked', 'qualified', 'closed');

-- CreateEnum
CREATE TYPE "TicketPriority" AS ENUM ('low', 'medium', 'high', 'urgent');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('open', 'in_progress', 'pending_client', 'resolved');

-- CreateEnum
CREATE TYPE "SubscriberStatus" AS ENUM ('active', 'unsubscribed', 'bounced');

-- CreateEnum
CREATE TYPE "PartnerStatus" AS ENUM ('pending', 'approved', 'archived');

-- CreateEnum
CREATE TYPE "CareerApplicationStatus" AS ENUM ('new', 'reviewing', 'shortlisted', 'rejected', 'hired');

-- CreateEnum
CREATE TYPE "AuditActionType" AS ENUM ('AUTH_LOGIN', 'AUTH_LOGOUT', 'CONTENT_UPDATE', 'LEAD_STATUS', 'ASSET_UPLOAD', 'SECURITY_EVENT', 'SETTINGS_CHANGE');

-- CreateEnum
CREATE TYPE "AuditStatus" AS ENUM ('success', 'warning', 'failed');

-- CreateTable
CREATE TABLE "admin_users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "role" "AdminRole" NOT NULL DEFAULT 'editor',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "operator_email" TEXT NOT NULL,
    "operator_role" TEXT NOT NULL,
    "action_type" "AuditActionType" NOT NULL,
    "entity_type" TEXT NOT NULL,
    "target_entity" TEXT NOT NULL,
    "change_summary" TEXT NOT NULL,
    "previous_value" TEXT,
    "new_value" TEXT,
    "ip_address" TEXT NOT NULL,
    "user_agent" TEXT NOT NULL,
    "status" "AuditStatus" NOT NULL DEFAULT 'success',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_pages" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" "PageCategory" NOT NULL DEFAULT 'main',
    "hero_eyebrow" TEXT,
    "hero_title" TEXT NOT NULL,
    "hero_subtitle" TEXT NOT NULL,
    "hero_cta_text" TEXT,
    "hero_cta_link" TEXT,
    "hero_secondary_cta_text" TEXT,
    "hero_secondary_cta_link" TEXT,
    "hero_image_url" TEXT,
    "meta_title" TEXT,
    "meta_description" TEXT NOT NULL,
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "updated_by" TEXT NOT NULL,
    "last_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "page_sections" (
    "id" TEXT NOT NULL,
    "page_id" TEXT NOT NULL,
    "section_key" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "name" TEXT NOT NULL,
    "eyebrow" TEXT,
    "headline" TEXT,
    "subtitle" TEXT,
    "body" TEXT,
    "bullets" JSONB,
    "cta_text" TEXT,
    "cta_link" TEXT,
    "image_url" TEXT,
    "image_alt" TEXT,
    "cards" JSONB,
    "meta" JSONB,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "page_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "global_configs" (
    "key" TEXT NOT NULL,
    "config_data" JSONB NOT NULL,
    "updated_by" TEXT NOT NULL DEFAULT 'System',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "global_configs_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "media_assets" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "MediaCategory" NOT NULL,
    "src" TEXT NOT NULL,
    "s3_key" TEXT,
    "alt" TEXT NOT NULL,
    "file_size" TEXT NOT NULL,
    "dimensions" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "in_use_locations" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blog_posts" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "short_title" TEXT,
    "category" TEXT NOT NULL,
    "filter_categories" TEXT[] DEFAULT ARRAY['all']::TEXT[],
    "date_label" TEXT NOT NULL,
    "read_time" TEXT NOT NULL,
    "author_name" TEXT NOT NULL,
    "author_role" TEXT,
    "author_avatar" TEXT,
    "image" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "takeaways" JSONB,
    "content_paragraphs" JSONB,
    "toc" JSONB,
    "html_content" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "blog_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "show_episodes" (
    "id" TEXT NOT NULL,
    "episode_number" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "youtube_id" TEXT NOT NULL,
    "embed_url" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "is_short" BOOLEAN NOT NULL DEFAULT false,
    "is_webinar" BOOLEAN NOT NULL DEFAULT false,
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "show_episodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "case_studies" (
    "id" TEXT NOT NULL,
    "slug" TEXT,
    "client" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "badge" TEXT NOT NULL,
    "subtitle" TEXT,
    "ref_code" TEXT,
    "partner_tier" TEXT,
    "before_state" TEXT,
    "after_state" TEXT,
    "logo" TEXT NOT NULL,
    "situation" TEXT NOT NULL,
    "challenge" TEXT NOT NULL,
    "solution" TEXT NOT NULL,
    "benefits" TEXT NOT NULL,
    "results" JSONB NOT NULL,
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "case_studies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "webinars" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "speaker" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "youtube_id" TEXT NOT NULL,
    "embed_url" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "key_takeaways" JSONB NOT NULL,
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "webinars_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "date_label" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "is_upcoming" BOOLEAN NOT NULL DEFAULT true,
    "image" TEXT,
    "rsvp_url" TEXT,
    "cta_text" TEXT,
    "external_link" TEXT,
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "news_items" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "date_label" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "is_external" BOOLEAN NOT NULL DEFAULT false,
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "news_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leads" (
    "id" TEXT NOT NULL,
    "ref_code" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "target_cloud" TEXT NOT NULL,
    "marketplace_status" TEXT NOT NULL,
    "service_interest" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" "LeadStatus" NOT NULL DEFAULT 'new',
    "notes" TEXT,
    "hubspot_synced" BOOLEAN NOT NULL DEFAULT false,
    "hubspot_synced_at" TIMESTAMP(3),
    "hubspot_error" TEXT,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calendly_bookings" (
    "id" TEXT NOT NULL,
    "booking_ref" TEXT NOT NULL,
    "invitee_name" TEXT NOT NULL,
    "invitee_email" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "session_type" TEXT NOT NULL,
    "scheduled_time" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "source_page" TEXT NOT NULL,
    "trigger_cta" TEXT NOT NULL,
    "host" TEXT NOT NULL,
    "status" "CalendlyStatus" NOT NULL DEFAULT 'scheduled',
    "meeting_url" TEXT NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "calendly_bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "support_tickets" (
    "id" TEXT NOT NULL,
    "ticket_number" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priority" "TicketPriority" NOT NULL DEFAULT 'medium',
    "message" TEXT NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'open',
    "assigned_to" TEXT,
    "hubspot_synced" BOOLEAN NOT NULL DEFAULT false,
    "hubspot_synced_at" TIMESTAMP(3),
    "hubspot_error" TEXT,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "support_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "newsletter_subscribers" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "source_page" TEXT NOT NULL,
    "status" "SubscriberStatus" NOT NULL DEFAULT 'active',
    "hubspot_synced" BOOLEAN NOT NULL DEFAULT false,
    "hubspot_synced_at" TIMESTAMP(3),
    "hubspot_error" TEXT,
    "subscribed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "newsletter_subscribers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "partner_registrations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "cloud_ecosystem" TEXT NOT NULL,
    "org_type" TEXT NOT NULL,
    "focus_area" TEXT NOT NULL,
    "job_title" TEXT,
    "division" TEXT,
    "office_location" TEXT,
    "referral_source" TEXT,
    "message" TEXT,
    "consent" BOOLEAN NOT NULL DEFAULT false,
    "status" "PartnerStatus" NOT NULL DEFAULT 'pending',
    "hubspot_synced" BOOLEAN NOT NULL DEFAULT false,
    "hubspot_synced_at" TIMESTAMP(3),
    "hubspot_error" TEXT,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "partner_registrations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "career_roles" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "short_region" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "full_title" TEXT NOT NULL,
    "apply_option" TEXT NOT NULL,
    "card_location" TEXT NOT NULL,
    "detail_location" TEXT NOT NULL,
    "work_mode" TEXT NOT NULL,
    "ecosystems" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "card_summary" TEXT NOT NULL,
    "about_role" TEXT NOT NULL,
    "ownership" JSONB NOT NULL,
    "who_you_are_intro" TEXT,
    "who_you_are" JSONB NOT NULL,
    "who_you_are_outro" TEXT,
    "work_environment" JSONB,
    "what_you_will_gain" JSONB NOT NULL,
    "how_to_apply" TEXT NOT NULL,
    "accent" TEXT NOT NULL DEFAULT 'sky',
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "career_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "career_applications" (
    "id" TEXT NOT NULL,
    "role_id" TEXT,
    "role_title" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "linkedin_url" TEXT NOT NULL,
    "location" TEXT,
    "why_role" TEXT,
    "background" TEXT,
    "status" "CareerApplicationStatus" NOT NULL DEFAULT 'new',
    "notes" TEXT,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "career_applications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_token_hash_key" ON "password_reset_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "password_reset_tokens_user_id_idx" ON "password_reset_tokens"("user_id");

-- CreateIndex
CREATE INDEX "audit_logs_action_type_idx" ON "audit_logs"("action_type");

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "site_pages_slug_key" ON "site_pages"("slug");

-- CreateIndex
CREATE INDEX "site_pages_status_idx" ON "site_pages"("status");

-- CreateIndex
CREATE INDEX "page_sections_page_id_sort_order_idx" ON "page_sections"("page_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "page_sections_page_id_section_key_key" ON "page_sections"("page_id", "section_key");

-- CreateIndex
CREATE INDEX "media_assets_category_idx" ON "media_assets"("category");

-- CreateIndex
CREATE UNIQUE INDEX "blog_posts_slug_key" ON "blog_posts"("slug");

-- CreateIndex
CREATE INDEX "blog_posts_status_sort_order_idx" ON "blog_posts"("status", "sort_order");

-- CreateIndex
CREATE INDEX "show_episodes_status_sort_order_idx" ON "show_episodes"("status", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "case_studies_slug_key" ON "case_studies"("slug");

-- CreateIndex
CREATE INDEX "case_studies_status_sort_order_idx" ON "case_studies"("status", "sort_order");

-- CreateIndex
CREATE INDEX "webinars_status_sort_order_idx" ON "webinars"("status", "sort_order");

-- CreateIndex
CREATE INDEX "events_status_is_upcoming_sort_order_idx" ON "events"("status", "is_upcoming", "sort_order");

-- CreateIndex
CREATE INDEX "news_items_status_sort_order_idx" ON "news_items"("status", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "leads_ref_code_key" ON "leads"("ref_code");

-- CreateIndex
CREATE INDEX "leads_status_idx" ON "leads"("status");

-- CreateIndex
CREATE INDEX "leads_submitted_at_idx" ON "leads"("submitted_at");

-- CreateIndex
CREATE UNIQUE INDEX "calendly_bookings_booking_ref_key" ON "calendly_bookings"("booking_ref");

-- CreateIndex
CREATE INDEX "calendly_bookings_status_idx" ON "calendly_bookings"("status");

-- CreateIndex
CREATE INDEX "calendly_bookings_created_at_idx" ON "calendly_bookings"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "support_tickets_ticket_number_key" ON "support_tickets"("ticket_number");

-- CreateIndex
CREATE INDEX "support_tickets_status_priority_idx" ON "support_tickets"("status", "priority");

-- CreateIndex
CREATE INDEX "support_tickets_submitted_at_idx" ON "support_tickets"("submitted_at");

-- CreateIndex
CREATE UNIQUE INDEX "newsletter_subscribers_email_key" ON "newsletter_subscribers"("email");

-- CreateIndex
CREATE INDEX "newsletter_subscribers_status_idx" ON "newsletter_subscribers"("status");

-- CreateIndex
CREATE INDEX "partner_registrations_status_idx" ON "partner_registrations"("status");

-- CreateIndex
CREATE INDEX "partner_registrations_submitted_at_idx" ON "partner_registrations"("submitted_at");

-- CreateIndex
CREATE UNIQUE INDEX "career_roles_slug_key" ON "career_roles"("slug");

-- CreateIndex
CREATE INDEX "career_roles_status_sort_order_idx" ON "career_roles"("status", "sort_order");

-- CreateIndex
CREATE INDEX "career_applications_status_idx" ON "career_applications"("status");

-- CreateIndex
CREATE INDEX "career_applications_submitted_at_idx" ON "career_applications"("submitted_at");

-- AddForeignKey
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "admin_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "page_sections" ADD CONSTRAINT "page_sections_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "site_pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_applications" ADD CONSTRAINT "career_applications_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "career_roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
