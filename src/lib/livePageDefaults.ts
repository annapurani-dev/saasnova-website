export interface ClosingCtaBlock {
  headline: string;
  subtitle: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  email: string;
  phone: string;
}

export interface StorefrontPhaseItem {
  badge: string;
  title: string;
  description: string;
  deliverablesLabel: string;
  deliverables: string[];
  visualSrc: string;
  visualAlt: string;
}

const DEFAULT_CALENDLY =
  "https://calendly.com/jen-saasnova/founder-strategy-session-scale-your-gtm-via-aws?month=2026-03";

export const DEFAULT_STOREFRONT_JOURNEY_HEADLINE =
  "What We Helped Build: Our Storefront Journey";

export const DEFAULT_STOREFRONT_JOURNEY_SUBTITLE =
  "Key contributions and milestone phases shaping the AWS Marketplace Storefront from Day-1 architecture to global ISV co-sell acceleration.";

export const DEFAULT_STOREFRONT_JOURNEY_PHASES: StorefrontPhaseItem[] = [
  {
    badge: "ARCHITECT & VALIDATE",
    title: "Branded Seller Architecture",
    description:
      "Collaborated as a Day-1 launch partner with AWS product leadership to design, stress-test, and standardize the modern branded seller storefront experience across multi-product ISV catalogs.",
    deliverablesLabel: "Core Deliverables",
    deliverables: [
      "Multi-Tier Catalog Hierarchy & Editions",
      "Verified AWS Trust & Compliance Badging",
      "High-Converting Storefront Taxonomies",
    ],
    visualSrc: "/images/solutions/sf-1.jpg",
    visualAlt: "Branded Seller Architecture Storefront Hub",
  },
  {
    badge: "ECOSYSTEM ROLLOUT",
    title: "ISV & Partner Enablement",
    description:
      "Partnered directly with innovative ISVs to scale offerings onto Storefront, operationalizing automated CPPO private offer rails, SNS/SQS event webhooks, and turnkey 7-day deployment SLAs.",
    deliverablesLabel: "Core Deliverables",
    deliverables: [
      "60-Second CPPO Private Offer Engine",
      "Automated SaaS SNS/SQS Webhook Rails",
      "Turnkey 7-Day Day-1 Listing SLA",
    ],
    visualSrc: "/images/solutions/sf-2.jpg",
    visualAlt: "60-Second CPPO Webhook Engine",
  },
  {
    badge: "SCALE & CO-SELL",
    title: "Cloud Co-Selling & Advisory",
    description:
      "Accelerating repeatable enterprise deal flow alongside AWS field sellers, unlocking pre-committed enterprise spend drawdowns (AWS EDP & Azure MACC) and joint GTM acceleration.",
    deliverablesLabel: "Core Deliverables",
    deliverables: [
      "Enterprise AWS EDP Budget Drawdowns",
      "APN ACE CRM Pipeline Automation",
      "Field Seller Co-Pitching Battlecards",
    ],
    visualSrc: "/images/how-we-execute/stage-4.jpg",
    visualAlt: "Cloud Co-Selling & EDP Drawdown",
  },
];

export const DEFAULT_STOREFRONT_CTA: ClosingCtaBlock = {
  headline: "Ready to turn your cloud listing into predictable pipeline?",
  subtitle:
    "Book a 30-min Storefront Strategy Session with Jen Dawson to explore your turnkey 7-day storefront deployment SLA.",
  primaryCtaText: "Book Strategy Session",
  primaryCtaLink: DEFAULT_CALENDLY,
  secondaryCtaText: "Explore Programs",
  secondaryCtaLink: "/solutions/growth-programs",
  email: "jen@saasnova.ai",
  phone: "+1 (201) 755-5369",
};

export const DEFAULT_GROWTH_SUITE_HEADER = {
  headline: "Select Your Program by Challenge",
  subtitle:
    "Pick your growth challenge below to inspect its tailored execution scope, deliverables, and measurable outcomes.",
};

export const DEFAULT_GROWTH_CTA: ClosingCtaBlock = {
  headline: "Ready to turn your cloud listing into predictable pipeline?",
  subtitle:
    "Book a 30-min Execution Strategy Session with Jen Dawson to explore whether Ignite, SuperNova, or NovaX fits your revenue goals.",
  primaryCtaText: "Book Strategy Session",
  primaryCtaLink: DEFAULT_CALENDLY,
  secondaryCtaText: "Explore Operators",
  secondaryCtaLink: "/solutions/fractional-operators",
  email: "jen@saasnova.ai",
  phone: "+1 (201) 755-5369",
};

export const DEFAULT_FRACTIONAL_SUITE_HEADER = {
  headline: "Select Your Embedded Service by Need",
  subtitle:
    "Pick your operational challenge below to inspect dedicated practitioner scope, deliverables, and measurable outcomes.",
};

export const DEFAULT_FRACTIONAL_CTA: ClosingCtaBlock = {
  headline: "Ready to embed high-performing alliance practitioners?",
  subtitle:
    "Book a 30-min Practitioner Strategy Session with Jen Dawson to explore whether PDM, PMM, or PAL fits your immediate GTM needs.",
  primaryCtaText: "Book Strategy Session",
  primaryCtaLink: DEFAULT_CALENDLY,
  secondaryCtaText: "Explore Programs",
  secondaryCtaLink: "/solutions/growth-programs",
  email: "jen@saasnova.ai",
  phone: "+1 (201) 755-5369",
};

export const DEFAULT_SYSTEMS_SUITE_HEADER = {
  headline: "Select Your GTM & Ops Infrastructure by Need",
  subtitle:
    "Pick your technical operational challenge below to inspect turnkey infrastructure scope, deliverables, and measurable outcomes.",
};

export const DEFAULT_SYSTEMS_CTA: ClosingCtaBlock = {
  headline: "Ready to eliminate cloud attribution leakage?",
  subtitle:
    "Book a 30-min Technical Discovery Session with Jen Dawson to explore complimentary PRM and PCM implementation runbooks.",
  primaryCtaText: "Book Strategy Session",
  primaryCtaLink: DEFAULT_CALENDLY,
  secondaryCtaText: "Explore Storefront",
  secondaryCtaLink: "/solutions/storefront",
  email: "jen@saasnova.ai",
  phone: "+1 (201) 755-5369",
};

export const DEFAULT_PARTNERS_PAGE_COPY = {
  cloudTracksHeadline: "Cloud Partner GTM Tracks",
  cloudTracksSubtitle:
    "Select your cloud organization to join SaaSNova's co-sell deal desks, speaking panels, and executive advisor community.",
  cloudUnlockHeading: "What Field Leaders & SMEs Unlock",
  cloudWhyHeading: "Why Cloud Leaders Partner with SaaSNova",
  cloudWhySubtitle:
    "How our executive alliance programs support field sellers, solution architects, and cloud leaders.",
  cloudWhyBenefits: [
    {
      title: "Direct ISV Advisory Access",
      desc: "Connect directly with pre-vetted, high-growth B2B software founders actively scaling their cloud marketplace co-sell motions.",
    },
    {
      title: "Executive Thought Leadership",
      desc: "Featured speaking spots on The Jen GTM Show, live LinkedIn Audio masterclasses, and executive roundtables with cloud leaders.",
    },
    {
      title: "Frictionless Co-Sell Velocity",
      desc: "Collaborate on qualified enterprise customer accounts to unlock ACE, Partner Center, and Partner Advantage pipeline credit.",
    },
  ],
  cloudCta: {
    headline: "Ready to execute across the cloud ecosystem together?",
    subtitle:
      "Book a 30-min Execution Strategy Session with Jen Dawson to explore how SaaSNova and your cloud team can accelerate ISV co-sell and cloud marketplace pipeline.",
    primaryCtaText: "Register as Cloud Partner",
    primaryCtaLink: "/contact?type=partnership&mode=hyperscaler#send-message",
    secondaryCtaText: "Schedule Partner Intro",
    secondaryCtaLink: DEFAULT_CALENDLY,
    email: "jen@saasnova.ai",
    phone: "+1 (201) 755-5369",
  },
  allianceHeroEyebrow: "Strategic Alliances Network",
  allianceHeroTitle: "Integrated Software Tools, Engineering & Gov Contracts.",
  allianceHeroSubtitle:
    "SaaSNova collaborates with specialized technology platforms, systems integrators, and government distributors to provide complete end-to-end execution.",
  allianceStageHeadline: "Strategic Alliances & Joint Ecosystem Motions",
  allianceStageSubtitle:
    "Explore ratified bilateral motions built with specialized platform and delivery partners. Select an alliance below to review architectural deliverables, starter bundles, and verified execution tracks.",
  allianceCta: {
    headline: "Join the SaaSNova Partner Network",
    subtitle:
      "Collaborate with SaaSNova to co-execute on cloud marketplace listings, streamline private offer workflows, and accelerate multi-cloud co-sell deal velocity.",
    primaryCtaText: "Register as Partner",
    primaryCtaLink: "/contact?type=partnership#send-message",
    secondaryCtaText: "Schedule Partner Intro",
    secondaryCtaLink: DEFAULT_CALENDLY,
    email: "jen@saasnova.ai",
    phone: "+1 (201) 755-5369",
  },
};
