export interface SiteLink {
  id: string;
  label: string;
  path: string;
  keywords: string[];
  summary: string;
}

export const SITE_LINKS: SiteLink[] = [
  {
    id: "home",
    label: "Homepage",
    path: "/",
    keywords: ["home", "saasnova", "gtm", "operator"],
    summary: "Operator-led GTM execution engine for SaaS ISVs across AWS, Azure, and Google Cloud.",
  },
  {
    id: "storefront",
    label: "Marketplace Storefront (SFaaS)",
    path: "/solutions/storefront",
    keywords: ["storefront", "sfaas", "listing", "private offer", "cpq", "marketplace"],
    summary: "Marketplace Storefront as a Service — multi-cloud listing, private offers, CPQ pricing.",
  },
  {
    id: "growth",
    label: "Growth Programs",
    path: "/solutions/growth-programs",
    keywords: ["ignite", "supernova", "novax", "growth", "sprint", "listing"],
    summary: "Ignite (1 mo), SuperNova (4 mo), NovaX (6 mo) structured co-sell and marketplace growth programs.",
  },
  {
    id: "fractional",
    label: "Fractional Operators",
    path: "/solutions/fractional-operators",
    keywords: ["pdmaas", "pmmaas", "palaas", "fractional", "pdm", "pmm", "pal"],
    summary: "PDMaaS, PMMaaS, and PALaaS embedded partner operators for ongoing co-sell execution.",
  },
  {
    id: "systems",
    label: "Systems & Ops",
    path: "/solutions/systems-ops",
    keywords: ["prmaas", "pcmaas", "prm", "partner central", "migration", "free"],
    summary: "PRMaaS and PCMaaS (free) for Partner Revenue Measurement and Partner Central migration.",
  },
  {
    id: "about",
    label: "About SaaSNova",
    path: "/about",
    keywords: ["about", "jen", "founder", "company", "philosophy"],
    summary: "Company story, founder Jen Dawson, philosophy, and journey.",
  },
  {
    id: "partners",
    label: "Partners & Alliances",
    path: "/partners",
    keywords: ["partners", "aws", "azure", "gcp", "alliance", "saasify", "workspan"],
    summary: "Cloud GTM partners and strategic alliances.",
  },
  {
    id: "resources",
    label: "Resources Hub",
    path: "/resources",
    keywords: ["blog", "webinar", "case study", "newsletter", "events", "news"],
    summary: "Blog, SaaSNova Show, case studies, webinars, events, news, and newsletter.",
  },
  {
    id: "contact",
    label: "Contact / Book a Call",
    path: "/contact",
    keywords: ["contact", "book", "call", "strategy", "schedule", "calendly"],
    summary: "Talk to SaaSNova about Cloud Marketplace GTM and open the founder calendar.",
  },
  {
    id: "support",
    label: "Support",
    path: "/support",
    keywords: ["support", "ticket", "help", "billing", "issue"],
    summary: "Submit a support ticket with 24-hour response SLA.",
  },
  {
    id: "careers",
    label: "Careers",
    path: "/careers",
    keywords: ["careers", "jobs", "hiring", "apply", "role"],
    summary: "Open roles and culture at SaaSNova.",
  },
];

export function recommendSiteLinks(query: string, limit = 3): SiteLink[] {
  const q = query.toLowerCase();
  const scored = SITE_LINKS.map((link) => {
    let score = 0;
    for (const kw of link.keywords) {
      if (q.includes(kw)) score += kw.length > 4 ? 3 : 2;
    }
    if (q.includes(link.label.toLowerCase())) score += 4;
    return { link, score };
  })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return SITE_LINKS.filter((l) =>
      ["growth", "contact", "storefront"].includes(l.id)
    ).slice(0, limit);
  }

  return scored.slice(0, limit).map((row) => row.link);
}

export function getSiteLinkById(id: string): SiteLink | undefined {
  return SITE_LINKS.find((l) => l.id === id);
}
