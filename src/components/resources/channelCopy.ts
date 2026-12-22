import type { PageSectionItem } from "@/types/admin";

export type ResourceChannelKey = "blog" | "show" | "case-studies" | "events" | "news";

export interface ResourceChannelCopy {
  /** Sidebar / channel bar label */
  label: string;
  /** Sidebar / channel bar caption */
  subtitle: string;
  /** Heading above the channel stage */
  headline: string;
  /** Pill beside the stage heading */
  eyebrow: string;
}

export const JEN_GTM_SHOW_LOGO = "/media/logos/brand/jen-gtm-show.png";

export const DEFAULT_CHANNEL_COPY: Record<ResourceChannelKey, ResourceChannelCopy> = {
  blog: {
    label: "Blog",
    subtitle: "Articles & Guides",
    headline: "SaaSNova Blog",
    eyebrow: "Articles & Guides",
  },
  show: {
    label: "The Jen GTM Show",
    subtitle: "Video & Podcasts",
    headline: "The Jen GTM Show",
    eyebrow: "Studio Broadcasts",
  },
  "case-studies": {
    label: "Case Studies",
    subtitle: "Proven Results",
    headline: "Case Studies",
    eyebrow: "Customer Proof",
  },
  events: {
    label: "Events",
    subtitle: "Live & Upcoming",
    headline: "Events & Summits",
    eyebrow: "Field Presence",
  },
  news: {
    label: "News & Press",
    subtitle: "Media & Updates",
    headline: "News & Press",
    eyebrow: "Official Wire",
  },
};

export function resolveChannelCopy(
  sections?: PageSectionItem[] | null
): Record<ResourceChannelKey, ResourceChannelCopy> {
  const result = { ...DEFAULT_CHANNEL_COPY };
  for (const key of Object.keys(DEFAULT_CHANNEL_COPY) as ResourceChannelKey[]) {
    const section = sections?.find((s) => s.id === `channel-${key}`);
    if (!section) continue;
    const d = DEFAULT_CHANNEL_COPY[key];
    result[key] = {
      label: section.name?.trim() || d.label,
      subtitle: section.subtitle?.trim() || d.subtitle,
      headline: section.headline?.trim() || d.headline,
      eyebrow: section.eyebrow?.trim() || d.eyebrow,
    };
  }
  return result;
}
