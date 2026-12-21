export interface AboutHeroData {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface AboutJourneyStage {
  badge: string;
  title: string;
  body: string;
  highlight: string;
}

export interface AboutJourneyData {
  headline: string;
  subheadline: string;
  narrative: string;
  stages: AboutJourneyStage[];
}

export interface AboutFounderData {
  name: string;
  role: string;
  byline: string;
  avatar: string;
  headline: string;
  subtitle: string;
  quote: string;
  experienceTitle: string;
  experienceBody: string;
  philosophyTitle: string;
  philosophyBody: string;
}

export interface CompanyStar {
  id: string;
  name: string;
  role: string;
  bottomLine1: string;
  bottomLine2: string;
  region: string;
  shortTag: string;
  bio: string;
  initials: string;
  badgeColor: "sky" | "pink";
  image?: string;
}

export interface AboutTeamData {
  headline: string;
  subtitle: string;
  stars: CompanyStar[];
}

export interface AboutClientItem {
  name: string;
  logoSrc?: string;
  logoClass?: string;
  domain: string;
}

export interface AboutClientsData {
  headline: string;
  subtitle: string;
  items: AboutClientItem[];
  moreBadgeTitle: string;
  moreBadgeSubtitle: string;
  stats: { value: string; label: string }[];
}

export interface AboutPhilosophyData {
  headline: string;
  quote: string;
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  email: string;
  phone: string;
}

export interface AboutPageData {
  hero: AboutHeroData;
  journey: AboutJourneyData;
  founder: AboutFounderData;
  team: AboutTeamData;
  clients: AboutClientsData;
  philosophy: AboutPhilosophyData;
}
