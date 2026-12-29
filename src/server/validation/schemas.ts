import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
  rememberMe: z.boolean().optional().default(true),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export const newPasswordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters long.")
  .max(128, "Password must be at most 128 characters long.")
  .regex(/[a-z]/, "Password must include a lowercase letter.")
  .regex(/[A-Z]/, "Password must include an uppercase letter.")
  .regex(/[0-9]/, "Password must include a number.");

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(4, "Reset code is required."),
  newPassword: newPasswordSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: newPasswordSchema,
});

export const leadCreateSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  email: z.string().trim().email("Valid email is required."),
  company: z.string().trim().min(1, "Company name is required."),
  inquiryType: z.enum(["lead", "partnership"]).optional().default("lead"),
  targetCloud: z.string().trim().optional().default(""),
  marketplaceStatus: z.string().trim().optional().default(""),
  serviceInterest: z.string().trim().optional().default(""),
  partnerOrgType: z.string().trim().optional().default(""),
  partnerEcosystem: z.string().trim().optional().default(""),
  partnerFocus: z.string().trim().optional().default(""),
  jobTitle: z.string().trim().optional().default(""),
  division: z.string().trim().optional().default(""),
  officeLocation: z.string().trim().optional().default(""),
  message: z.string().trim().min(1, "Message is required."),
  pageUri: z.string().trim().optional(),
}).superRefine((d, ctx) => {
  if (d.inquiryType !== "lead") return;
  if (!d.targetCloud) ctx.addIssue({ code: "custom", path: ["targetCloud"], message: "Target cloud marketplace is required." });
  if (!d.marketplaceStatus) ctx.addIssue({ code: "custom", path: ["marketplaceStatus"], message: "Current marketplace status is required." });
  if (!d.serviceInterest) ctx.addIssue({ code: "custom", path: ["serviceInterest"], message: "Primary service of interest is required." });
});

export const supportCreateSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  email: z.string().trim().email("Valid email is required."),
  company: z.string().trim().min(1, "Company name is required."),
  category: z.string().trim().min(1, "Support category is required."),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional().default("medium"),
  message: z.string().trim().min(1, "Issue description is required."),
  pageUri: z.string().trim().optional(),
});

export const subscriberCreateSchema = z.object({
  email: z.string().trim().email("Valid email is required."),
  sourcePage: z.string().trim().optional().default("Footer"),
  pageUri: z.string().trim().optional(),
});

export const partnerCreateSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  email: z.string().trim().email("Valid email is required."),
  company: z.string().trim().min(1, "Company is required."),
  cloudEcosystem: z.string().trim().min(1, "Cloud ecosystem is required."),
  orgType: z.string().trim().min(1, "Organization type is required."),
  focusArea: z.string().trim().min(1, "Focus area is required."),
  jobTitle: z.string().trim().min(1, "Job title is required."),
  division: z.string().trim().min(1, "Division is required."),
  officeLocation: z.string().trim().min(1, "Primary office location is required."),
  city: z.string().trim().optional().default(""),
  state: z.string().trim().optional().default(""),
  country: z.string().trim().optional().default(""),
  referralSource: z.string().trim().min(1, "Referral source is required."),
  message: z.string().trim().min(1, "Message is required."),
  consent: z.boolean().optional().default(false),
  pageUri: z.string().trim().optional(),
}).superRefine((d, ctx) => {
  // Only the AWS and Azure forms ask for these.
  if (d.cloudEcosystem !== "AWS" && d.cloudEcosystem !== "Azure") return;
  if (!d.city) ctx.addIssue({ code: "custom", path: ["city"], message: "City is required." });
  if (!d.state) ctx.addIssue({ code: "custom", path: ["state"], message: "State is required." });
  if (!d.country) ctx.addIssue({ code: "custom", path: ["country"], message: "Country is required." });
});

export const careerApplySchema = z.object({
  roleId: z.string().trim().optional(),
  roleTitle: z.string().trim().min(1, "Role selection is required."),
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  email: z.string().trim().email("Valid email is required."),
  linkedinUrl: z.string().trim().url("Valid LinkedIn URL is required."),
  location: z.string().trim().min(1, "Location is required."),
  whyRole: z.string().trim().min(1, "Reason for applying is required."),
  background: z.string().trim().min(1, "Relevant background is required."),
});

export const leadUpdateSchema = z.object({
  status: z.enum(["new", "contacted", "discovery_booked", "qualified", "closed"]).optional(),
  notes: z.string().optional(),
});

export const ticketUpdateSchema = z.object({
  status: z.enum(["open", "in_progress", "pending_client", "resolved"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  assignedTo: z.string().nullable().optional(),
});

export const calendlyUpdateSchema = z.object({
  status: z.enum(["scheduled", "completed", "rescheduled", "cancelled"]).optional(),
  notes: z.string().optional(),
});

export const partnerUpdateSchema = z.object({
  status: z.enum(["pending", "approved", "archived"]).optional(),
});

export const subscriberUpdateSchema = z.object({
  status: z.enum(["active", "unsubscribed", "bounced"]).optional(),
});

export const careerApplicationUpdateSchema = z.object({
  status: z.enum(["new", "reviewing", "shortlisted", "rejected", "hired"]).optional(),
  notes: z.string().optional(),
});

export const pageUpdateSchema = z.object({
  title: z.string().trim().min(1).optional(),
  heroEyebrow: z.string().nullable().optional(),
  heroTitle: z.string().trim().min(1).optional(),
  heroSubtitle: z.string().optional(),
  heroCtaText: z.string().nullable().optional(),
  heroCtaLink: z.string().nullable().optional(),
  heroSecondaryCtaText: z.string().nullable().optional(),
  heroSecondaryCtaLink: z.string().nullable().optional(),
  heroImageUrl: z.string().nullable().optional(),
  metaTitle: z.string().nullable().optional(),
  metaDescription: z.string().optional(),
  status: z.enum(["published", "draft", "scheduled"]).optional(),
  sections: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        name: z.string().trim().min(1),
        eyebrow: z.string().nullable().optional(),
        headline: z.string().nullable().optional(),
        subtitle: z.string().nullable().optional(),
        body: z.string().nullable().optional(),
        bullets: z.array(z.string()).nullable().optional(),
        ctaText: z.string().nullable().optional(),
        ctaLink: z.string().nullable().optional(),
        imageUrl: z.string().nullable().optional(),
        imageAlt: z.string().nullable().optional(),
        cards: z.array(z.record(z.string(), z.unknown())).nullable().optional(),
        meta: z.record(z.string(), z.unknown()).nullable().optional(),
      })
    )
    .optional(),
});

export const mediaCreateSchema = z.object({
  name: z.string().trim().min(1),
  category: z.enum([
    "client_logos",
    "cloud_partners",
    "strategic_alliances",
    "headshots",
    "event_media",
    "brand_badges",
  ]),
  src: z.string().trim().min(1),
  s3Key: z.string().optional(),
  alt: z.string().trim().min(1),
  fileSize: z.string().trim().optional().default("Uploaded"),
  dimensions: z.string().optional(),
  tags: z.array(z.string()).optional().default([]),
  inUseLocations: z.array(z.string()).optional().default([]),
});

export const mediaUpdateSchema = z.object({
  name: z.string().trim().min(1).optional(),
  category: z
    .enum([
      "client_logos",
      "cloud_partners",
      "strategic_alliances",
      "headshots",
      "event_media",
      "brand_badges",
    ])
    .optional(),
  src: z.string().trim().min(1).optional(),
  s3Key: z.string().nullable().optional(),
  alt: z.string().trim().min(1).optional(),
  fileSize: z.string().trim().optional(),
  dimensions: z.string().nullable().optional(),
  tags: z.array(z.string()).optional(),
  inUseLocations: z.array(z.string()).optional(),
  replaceReferences: z.boolean().optional().default(false),
});

export const chatStartSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(120),
  email: z.string().trim().max(254).email("Please enter a valid email address."),
  company: z.string().trim().min(1, "Please enter your company name.").max(160),
  pageUri: z.string().trim().max(300).optional(),
  visitorId: z.string().trim().max(100).optional(),
});

export const chatMessageSchema = z.object({
  message: z.string().trim().min(1, "Message is required.").max(1500, "Please keep your message a little shorter."),
  sessionId: z.string().trim().min(1, "Please share your details to start the chat.").max(64),
  pageUri: z.string().trim().max(300).optional(),
});

export const chatFeedbackSchema = z.object({
  sessionId: z.string().trim().min(1).max(64),
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().trim().max(1000).optional(),
  endReason: z.enum(["manual", "closed", "inactive"]).default("manual"),
});

export const knowledgeUploadSchema = z.object({
  title: z.string().trim().min(1),
  filename: z.string().trim().min(1),
  content: z.string().min(1, "Document content is required."),
  contentType: z.string().trim().optional().default("text/markdown"),
});
