export interface NewsArticle {
  masthead: string;
  cardMasthead?: string;
  briefQuote?: string;
  briefAttribution?: string;
  volume: string;
  issueDate: string;
  deck: string;
  dateline: string;
  leadParagraph: string;
  paragraphs: string[];
  quotes: {
    speaker: string;
    role: string;
    quote: string;
  }[];
  deliverables?: {
    title: string;
    description: string;
  }[];
  wireMeta?: {
    source: string;
    contact: string;
    distribution: string[];
    originalUrl: string;
  };
}

export const NEWS_ARTICLES: Record<string, NewsArticle> = {
  "pr-aws-storefront": {
    masthead: "THE SAASNOVA CHRONICLE",
    cardMasthead: "SAASNOVA CHRONICLE",
    briefQuote:
      "A launch partner for the new AWS Marketplace Storefront helping organizations adopt quickly and effectively.",
    briefAttribution: "Hussein Khazaal, AWS",
    volume: "VOL. 26 · NO. 6",
    issueDate: "Tuesday, June 16, 2026",
    deck: "Dedicated digital storefront hubs unify fragmented marketplace listings into single authoritative seller experiences that enterprise cloud buyers can browse and transact with confidence.",
    dateline: "NEW YORK, NY & SEATTLE, WA",
    leadParagraph:
      "SaaSNova, the operator-led cloud go-to-market execution engine, today announced its selection as an official launch partner for the new AWS Marketplace Storefront. The initiative introduces dedicated, branded digital destinations inside AWS Marketplace, empowering independent software vendors (ISVs) to streamline buyer discovery, consolidate multi-product catalogs, and accelerate cloud co-sell pipeline.",
    paragraphs: [
      "Historically, software vendors on AWS Marketplace operated across fragmented individual product listings. Enterprise buyers navigating complex software purchases frequently struggled with discoverability, multi-product contract terms, and channel alignment. With the rollout of AWS Marketplace Storefront, sellers gain a unified, brand-first destination that showcases their full product taxonomy, security trust credentials, and custom private offer options in a single hub.",
      "As a Day-1 launch partner, SaaSNova worked closely alongside AWS Marketplace product leadership and enterprise ISVs to validate seller storefront layouts, test product taxonomies, and pioneer real-world buyer transaction workflows.",
      "By simplifying marketplace operations and bridging technical listing architecture with real-world field teaming, SaaSNova turns marketplace storefronts from static directory pages into active revenue-generating execution engines.",
    ],
    quotes: [
      {
        speaker: "Hussein Khazaal",
        role: "Sr. Manager of Product, AWS Marketplace Storefront",
        quote:
          "We're excited to have SaaSNova as a launch partner for AWS Marketplace Storefront. Their hands-on experience supporting ISVs and channel partners, combined with their ability to operationalize cloud GTM motions, makes them a strong partner for helping organizations adopt Storefront quickly and effectively.",
      },
      {
        speaker: "Barinder Singh",
        role: "CEO, PharmacoEvidence",
        quote:
          "As a global ISV organization, having a partner like SaaSNova gives us a strategic advantage in how we continue to grow our customer reach through new features such as the AWS Marketplace Storefront. Their operator-level understanding of cloud GTM helped us move faster, simplify operations, and unlock revenue pathways.",
      },
      {
        speaker: "Jen Dawson",
        role: "Founder & CEO, SaaSNova",
        quote:
          "By simplifying marketplace operations and reducing friction, we enable ISVs and partners to focus on what matters most: executing high-velocity GTM motions and building repeatable revenue engines with AWS.",
      },
    ],
    deliverables: [
      {
        title: "Branded Seller Architecture",
        description:
          "Custom brand hub layout, unified seller banners, multi-product catalog taxonomy, and enterprise security badges.",
      },
      {
        title: "ISV & Ecosystem Enablement",
        description:
          "Hyperscaler categorization alignment, tiered SaaS contract & dimension pricing, and live transacting validation.",
      },
      {
        title: "Real-World Cloud Co-Selling",
        description:
          "Instant Private Offer generation engine, AWS ACE deal registration, and proactive AWS field sales teaming.",
      },
    ],
    wireMeta: {
      source: "SaaSNova Global Communications Desk",
      contact: "press@saasnova.ai | (201) 755-5369",
      distribution: ["Enterprise SaaS", "Cloud Marketplaces", "AWS APN Ecosystem", "Technology Alliances"],
      originalUrl: "/solutions/storefront",
    },
  },

  "pr-saasify-bundle": {
    masthead: "THE GLOBAL CLOUD DISPATCH",
    cardMasthead: "GLOBAL DISPATCH",
    briefQuote:
      "The first starter bundle to help ISVs go Marketplace & Co-Sell ready in weeks, not months.",
    briefAttribution: "Manesh R., Spektra",
    volume: "VOL. 26 · NO. 5 · SPECIAL SYNDICATION",
    issueDate: "Thursday, April 30, 2026",
    deck: "First-of-its-kind starter bundle unifies infrastructure setup with active field enablement, allowing seed and growth-stage software companies to bypass the usual 6-month delay and reach AWS credibility in weeks.",
    dateline: "SEATTLE, WA & NEW YORK, NY — EINPresswire.com",
    leadParagraph:
      "SaaSify, an AWS Marketplace and co-sell enablement platform specialist, today announced the launch of the First AWS Partner Starter Bundle in partnership with SaaSNova, a cloud go-to-market (GTM) execution partner for AWS-aligned ISVs. The joint bundle gives seed-stage and early-growth software companies a structured, expert-led path to launching as credible AWS partners—delivered across four focused workstreams in three to four weeks.",
    paragraphs: [
      "Most software vendors join the AWS Partner Network without a partner-ready plan. Historically, GTM strategy, Partner Central management, and Marketplace listing activation were handled by disjointed vendors in sequence, causing months of delays, internal misalignment, and missed co-sell opportunities.",
      "These operational gaps persist because conventional consultancies provide slide decks instead of embedded execution, leaving ISVs without the operator-led field motion required to activate AWS sales teams.",
      "The First AWS Partner Starter Bundle eliminates this friction by running all workstreams in parallel from Day One. While SaaSify handles end-to-end technical listing infrastructure and private offer automation, SaaSNova drives the co-sell narrative, ICP mapping, Partner Central tier alignment, and AWS field sales engagement.",
    ],
    quotes: [
      {
        speaker: "Manesh Raveendran Pillai",
        role: "Co-Founder, SaaSify (Spektra Systems)",
        quote:
          "Top AWS partners pair Marketplace strength with sharp GTM. This bundle does both: SaaSify handles infrastructure, SaaSNova drives co-sell, so ISVs go live as credible partners in weeks, not months.",
      },
      {
        speaker: "Jen Dawson",
        role: "Founder & CEO, SaaSNova",
        quote:
          "Joining the AWS Partner Network is a major inflection point for any ISV, and our goal was to make that path fast, clear, and execution-ready. Partnering with SaaSify gives customers cloud GTM execution and Marketplace activation running in parallel from day one, fully aligned with AWS and ready for real field engagement.",
      },
    ],
    deliverables: [
      {
        title: "Week 0: Alignment & Baseline",
        description: "GTM baseline, ICP definition, KPIs, AWS scoring alignment, and Marketplace readiness validation.",
      },
      {
        title: "Weeks 1–2: Partner Central",
        description: "Enablement, ISVA/Select Tier mapping, AWS scoring confirmation, and Partner Central hygiene.",
      },
      {
        title: "Weeks 1–4: Marketplace Infrastructure",
        description: "End-to-end listing activation, SaaS contract configurations, and private offer automation.",
      },
      {
        title: "Weeks 2–4: GTM & Co-Sell Motion",
        description: "Field-ready co-sell narrative, AWS 'Better Together' positioning, and early AWS rep alignment.",
      },
      {
        title: "Week 4: Closeout & Production Launch",
        description: "Live transacting confirmation, validated scoring, and Phase 2 ACE deal registration roadmap.",
      },
    ],
    wireMeta: {
      source: "EIN Presswire Syndicated Release · Spektra Systems & SaaSNova",
      contact: "Amit Malik | Spektra Systems (+1 415-527-5513) | jen@saasnova.ai",
      distribution: ["Business & Economy", "IT Industry", "Cloud Marketplaces", "International Tech"],
      originalUrl:
        "https://www.einpresswire.com/article/908400568/saasify-and-saasnova-launch-the-first-aws-partner-starter-bundle-to-help-isvs-go-marketplace-co-sell-ready-in-weeks",
    },
  },
};
