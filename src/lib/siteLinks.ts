export interface SiteLink {
  id: string;
  label: string;
  path: string;
  summary: string;
  /** Distinctive phrases that tie a question or answer to this page or section. */
  keywords: string[];
  /** Broader phrases that only count toward relevance when nothing specific matches. */
  related?: string[];
  parentId?: string;
  /** How a model-picked link is validated. */
  kind?: "offering" | "section" | "page" | "resource";
}

/**
 * Every page and in-page section Spark may link to. Paths must match real routes
 * and anchors handled by the destination pages.
 */
export const SITE_LINKS: SiteLink[] = [
  {
    id: "home",
    label: "Home",
    path: "/",
    summary: "SaaSNova overview.",
    keywords: ["homepage", "home page"],
    kind: "page",
  },
  {
    id: "home-trust",
    label: "Trusted By",
    path: "/#trust",
    parentId: "home",
    summary: "Companies that trust SaaSNova.",
    keywords: ["trusted by"],
    kind: "section",
  },
  {
    id: "home-execution",
    label: "How We Execute",
    path: "/#how-we-execute",
    parentId: "home",
    summary: "How SaaSNova embeds into a team's cloud GTM execution.",
    keywords: ["how we execute", "how do you work", "how you work", "execution engine", "engagement model", "operator-led"],
    kind: "section",
  },
  {
    id: "home-solutions",
    label: "Solutions Overview",
    path: "/#solutions",
    parentId: "home",
    summary: "Overview of all SaaSNova solutions and which one fits.",
    keywords: ["your solutions", "what solutions", "what services", "what do you offer", "what do you do", "offerings", "services you offer"],
    kind: "section",
  },
  {
    id: "home-testimonials",
    label: "Client Testimonials",
    path: "/#testimonials",
    parentId: "home",
    summary: "What clients and partners say about SaaSNova.",
    keywords: ["testimonial", "testimonials", "reviews", "feedback from clients"],
    kind: "section",
  },

  {
    id: "storefront",
    label: "AWS Marketplace Storefront",
    path: "/solutions/storefront",
    summary: "AWS Marketplace Storefront solution (SFaaS).",
    keywords: ["storefront", "sfaas", "buy with aws"],
    kind: "offering",
  },
  {
    id: "storefront-journey",
    label: "Storefront Journey",
    path: "/solutions/storefront#what-we-helped-build",
    parentId: "storefront",
    summary: "SaaSNova's journey building AWS Marketplace Storefront.",
    keywords: ["storefront journey", "what we helped build", "storefront launch"],
    kind: "section",
  },
  {
    id: "storefront-ecosystem",
    label: "Storefront Ecosystem",
    path: "/solutions/storefront#partner-ecosystem",
    parentId: "storefront",
    summary: "Partners and customers in the Storefront ecosystem.",
    keywords: ["storefront ecosystem"],
    kind: "section",
  },
  {
    id: "storefront-testimonials",
    label: "Storefront Testimonials",
    path: "/solutions/storefront#testimonials",
    parentId: "storefront",
    summary: "What partners say about Storefront.",
    keywords: ["storefront testimonials", "storefront reviews"],
    kind: "section",
  },
  {
    id: "programs",
    label: "Programs",
    path: "/solutions/growth-programs#program-selection",
    summary: "Growth programs overview: Ignite, SuperNova and NovaX.",
    keywords: ["growth program", "growth programs", "programs", "your program"],
    related: ["marketplace listing", "listing", "launch", "timeline", "go live", "get listed"],
    kind: "page",
  },
  {
    id: "ignite",
    label: "Ignite: AWS Marketplace GTM Activation Program",
    path: "/solutions/growth-programs#ignite",
    parentId: "programs",
    summary: "Ignite activation sprint for AWS Marketplace.",
    keywords: ["ignite"],
    kind: "offering",
  },
  {
    id: "supernova",
    label: "SuperNova: AWS Marketplace GTM Expansion Program",
    path: "/solutions/growth-programs#supernova",
    parentId: "programs",
    summary: "SuperNova growth program.",
    keywords: ["supernova", "super nova"],
    kind: "offering",
  },
  {
    id: "novax",
    label: "NovaX: AWS Marketplace GTM Premium Program",
    path: "/solutions/growth-programs#novax",
    parentId: "programs",
    summary: "NovaX multi-cloud scale program.",
    keywords: ["novax", "nova x"],
    kind: "offering",
  },

  {
    id: "services",
    label: "Services",
    path: "/solutions/fractional-operators#operator-selection",
    summary: "Embedded fractional services: PDMaaS, PMMaaS and PALaaS.",
    keywords: ["fractional", "embedded operators", "managed services", "your services"],
    related: ["co-sell", "cosell", "co-selling", "ace pipeline", "pipeline generation"],
    kind: "page",
  },
  {
    id: "pdmaas",
    label: "Partner Development Manager as a Service",
    path: "/solutions/fractional-operators#pdmaas",
    parentId: "services",
    summary: "Partner Development Manager as a Service.",
    keywords: ["pdmaas", "pdm", "partner development manager"],
    kind: "offering",
  },
  {
    id: "pmmaas",
    label: "Partner Marketing Manager as a Service",
    path: "/solutions/fractional-operators#pmmaas",
    parentId: "services",
    summary: "Partner Marketing Manager as a Service.",
    keywords: ["pmmaas", "pmm", "partner marketing manager", "partner marketing"],
    kind: "offering",
  },
  {
    id: "palaas",
    label: "Partner Alliance Leader as a Service",
    path: "/solutions/fractional-operators#palaas",
    parentId: "services",
    summary: "Partner Alliance Leader as a Service.",
    keywords: ["palaas", "pal", "partner alliance leader", "alliance leader"],
    kind: "offering",
  },

  {
    id: "gtm-ops",
    label: "GTM & Operations",
    path: "/solutions/systems-ops#systems-selection",
    summary: "GTM operations automation: PRMaaS and PCMaaS.",
    keywords: ["gtm & ops", "gtm ops", "gtm and ops", "systems & ops", "systems and ops"],
    kind: "page",
  },
  {
    id: "prmaas",
    label: "Partner Revenue Measurement as a Service",
    path: "/solutions/systems-ops#prmaas",
    parentId: "gtm-ops",
    summary: "Partner Revenue Measurement as a Service.",
    keywords: ["prmaas", "prm", "partner revenue measurement", "revenue attribution"],
    kind: "offering",
  },
  {
    id: "pcmaas",
    label: "Partner Central Migration as a Service",
    path: "/solutions/systems-ops#pcmaas",
    parentId: "gtm-ops",
    summary: "Partner Central Migration as a Service.",
    keywords: ["pcmaas", "pcm", "partner central migration", "partner central"],
    kind: "offering",
  },

  {
    id: "about",
    label: "About",
    path: "/about",
    summary: "About SaaSNova.",
    keywords: ["about saasnova", "about your company", "about the company", "what is saasnova", "who is saasnova"],
    kind: "page",
  },
  {
    id: "about-journey",
    label: "Our Story",
    path: "/about#journey",
    parentId: "about",
    summary: "The SaaSNova story and journey.",
    keywords: ["saasnova story", "our story", "your story", "journey of saasnova", "when was saasnova founded", "history of saasnova", "philosophy"],
    kind: "section",
  },
  {
    id: "about-founder",
    label: "Founder",
    path: "/about#founder",
    parentId: "about",
    summary: "Founder and CEO Jen Dawson.",
    keywords: ["jen dawson", "who is jen", "founder", "who founded", "who started", "ceo"],
    kind: "section",
  },
  {
    id: "about-team",
    label: "Team",
    path: "/about#stars",
    parentId: "about",
    summary: "The SaaSNova team.",
    keywords: ["your team", "saasnova team", "team members", "meet the team", "company stars"],
    kind: "section",
  },
  {
    id: "about-clients",
    label: "Clients",
    path: "/about#clients",
    parentId: "about",
    summary: "SaaSNova's clients.",
    keywords: ["your clients", "your customers", "saasnova clients", "who do you work with", "who have you worked with", "client list"],
    kind: "section",
  },

  {
    id: "partners-cloud",
    label: "Cloud Hyperscalers",
    path: "/partners?view=cloud-marketplaces",
    summary: "Cloud hyperscaler partnerships.",
    keywords: ["hyperscaler", "hyperscalers", "cloud partners", "which clouds", "clouds do you"],
    kind: "page",
  },
  {
    id: "partner-aws",
    label: "Amazon Web Services",
    path: "/partners?view=cloud-marketplaces&cloud=aws-gtm#cloud-nexus",
    parentId: "partners-cloud",
    summary: "SaaSNova's AWS partnership.",
    keywords: ["aws partner", "partner with aws", "aws partnership", "partnership with aws", "isv accelerate", "advanced tier", "partner status"],
    kind: "section",
  },
  {
    id: "partner-azure",
    label: "Microsoft Azure",
    path: "/partners?view=cloud-marketplaces&cloud=azure-gtm#cloud-nexus",
    parentId: "partners-cloud",
    summary: "SaaSNova's Microsoft Azure partnership.",
    keywords: ["azure partnership", "azure partner", "microsoft partner"],
    related: ["azure", "microsoft"],
    kind: "section",
  },
  {
    id: "partner-gcp",
    label: "Google Cloud",
    path: "/partners?view=cloud-marketplaces&cloud=gcp-gtm#cloud-nexus",
    parentId: "partners-cloud",
    summary: "SaaSNova's Google Cloud partnership.",
    keywords: ["google cloud partner", "gcp partner", "partner advantage"],
    related: ["google cloud", "gcp"],
    kind: "section",
  },
  {
    id: "partners-alliances",
    label: "Strategic Alliances",
    path: "/partners?view=strategic-alliances",
    summary: "Strategic technology and delivery alliances.",
    keywords: ["strategic alliance", "strategic alliances", "alliances", "your partners", "technology partners"],
    kind: "page",
  },
  {
    id: "partner-saasify",
    label: "SaaSify",
    path: "/partners?view=strategic-alliances&partner=saasify",
    parentId: "partners-alliances",
    summary: "SaaSify alliance and the AWS Partner Starter Bundle.",
    keywords: ["saasify", "starter bundle"],
    kind: "offering",
  },
  {
    id: "partner-workspan",
    label: "WorkSpan",
    path: "/partners?view=strategic-alliances&partner=workspan",
    parentId: "partners-alliances",
    summary: "WorkSpan alliance.",
    keywords: ["workspan"],
    kind: "offering",
  },
  {
    id: "partner-pronix",
    label: "Pronix",
    path: "/partners?view=strategic-alliances&partner=pronix",
    parentId: "partners-alliances",
    summary: "Pronix alliance.",
    keywords: ["pronix"],
    kind: "offering",
  },
  {
    id: "partner-carahsoft",
    label: "Carahsoft",
    path: "/partners?view=strategic-alliances&partner=carahsoft",
    parentId: "partners-alliances",
    summary: "Carahsoft alliance.",
    keywords: ["carahsoft"],
    kind: "offering",
  },

  {
    id: "resources",
    label: "Resources",
    path: "/resources",
    summary: "SaaSNova media and learning hub.",
    keywords: ["resources", "newsletter", "nova brief"],
    kind: "page",
  },
  {
    id: "resources-blog",
    label: "Blog",
    path: "/resources?view=blog#resources-workspace",
    parentId: "resources",
    summary: "SaaSNova blog.",
    keywords: ["blog", "blogs", "articles"],
    kind: "section",
  },
  {
    id: "resources-show",
    label: "The Jen GTM Show",
    path: "/resources?view=show#resources-workspace",
    parentId: "resources",
    summary: "The Jen GTM Show episodes.",
    keywords: ["jen gtm show", "gtm show", "podcast", "episodes", "videos"],
    kind: "section",
  },
  {
    id: "resources-webinars",
    label: "Webinars",
    path: "/resources?view=webinars#resources-workspace",
    parentId: "resources",
    summary: "Webinar recordings.",
    keywords: ["webinar", "webinars"],
    kind: "section",
  },
  {
    id: "resources-cases",
    label: "Case Studies",
    path: "/resources?view=case-studies#resources-workspace",
    parentId: "resources",
    summary: "Client case studies.",
    keywords: ["case study", "case studies", "success story", "success stories"],
    kind: "section",
  },
  {
    id: "resources-events",
    label: "Events",
    path: "/resources?view=events#resources-workspace",
    parentId: "resources",
    summary: "Upcoming events.",
    keywords: ["events", "upcoming event", "conference", "conferences"],
    kind: "section",
  },
  {
    id: "resources-news",
    label: "News",
    path: "/resources?view=news#resources-workspace",
    parentId: "resources",
    summary: "News and press releases.",
    keywords: ["news", "press release", "press releases", "announcements"],
    kind: "section",
  },

  {
    id: "careers",
    label: "Careers",
    path: "/careers",
    summary: "Careers at SaaSNova.",
    keywords: ["careers", "career", "work at saasnova"],
    kind: "page",
  },
  {
    id: "careers-roles",
    label: "Open Roles",
    path: "/careers#open-roles",
    parentId: "careers",
    summary: "Current job openings.",
    keywords: ["open roles", "open role", "jobs", "job openings", "hiring", "vacancies"],
    kind: "section",
  },
  {
    id: "careers-apply",
    label: "Open Application",
    path: "/careers#open-application",
    parentId: "careers",
    summary: "General application to join SaaSNova.",
    keywords: ["open application", "how to apply", "how do i apply"],
    kind: "section",
  },

  {
    id: "contact",
    label: "Contact",
    path: "/contact",
    summary: "Contact SaaSNova or book a strategy session.",
    keywords: ["contact", "get in touch", "reach out", "email address", "phone number"],
    kind: "page",
  },
  {
    id: "contact-message",
    label: "Send Message",
    path: "/contact#send-message",
    parentId: "contact",
    summary: "Inquiry form to message SaaSNova.",
    keywords: ["send a message", "send message", "inquiry", "enquiry", "sales team"],
    kind: "section",
  },
  {
    id: "partnership-form",
    label: "Partnership Form",
    path: "/contact?type=partnership#send-message",
    parentId: "contact",
    summary: "Form for partnership requests.",
    keywords: ["partner with saasnova", "partnering with saasnova", "partnership with saasnova", "partnership with you", "become a partner", "reseller"],
    kind: "section",
  },
  {
    id: "support",
    label: "Support",
    path: "/support",
    summary: "Client support desk.",
    keywords: ["customer support", "technical support", "support team", "client support"],
    kind: "page",
  },
  {
    id: "support-ticket",
    label: "Submit Ticket",
    path: "/support#support-ticket",
    parentId: "support",
    summary: "Submit a support ticket.",
    keywords: ["support ticket", "raise a ticket", "open a ticket", "submit a ticket"],
    kind: "section",
  },
  {
    id: "privacy",
    label: "Privacy Policy",
    path: "/privacy",
    summary: "Privacy policy.",
    keywords: ["privacy", "privacy policy", "personal data", "my data"],
    kind: "page",
  },
  {
    id: "terms",
    label: "Terms of Use",
    path: "/terms",
    summary: "Website terms.",
    keywords: ["terms of use", "terms of service", "terms and conditions"],
    kind: "page",
  },
];

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const patternCache = new Map<string, RegExp>();

export function mentions(text: string, phrase: string) {
  const key = phrase.toLowerCase();
  let pattern = patternCache.get(key);
  if (!pattern) {
    pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(key)}($|[^a-z0-9])`, "i");
    patternCache.set(key, pattern);
  }
  return pattern.test(text);
}

export function keywordHits(link: SiteLink, text: string) {
  return link.keywords.filter((kw) => mentions(text, kw)).length;
}

export function relatedHits(link: SiteLink, text: string) {
  return (link.related ?? []).filter((kw) => mentions(text, kw)).length;
}

/** Strip a parent page when one of its own sections is already listed. */
export function dedupeLinks(links: SiteLink[], catalog: SiteLink[] = SITE_LINKS) {
  const byId = new Map(catalog.map((l) => [l.id, l]));
  const seen = new Set<string>();
  const unique = links.filter((l) => {
    if (seen.has(l.path)) return false;
    seen.add(l.path);
    return true;
  });
  const covered = new Set<string>();
  for (const link of unique) {
    let parent = link.parentId;
    while (parent && !covered.has(parent)) {
      covered.add(parent);
      parent = byId.get(parent)?.parentId;
    }
  }
  return unique.filter((l) => !covered.has(l.id));
}

/** Find relevant static pages for a piece of text. Returns nothing when nothing matches. */
export function recommendSiteLinks(query: string, catalog: SiteLink[] = SITE_LINKS): SiteLink[] {
  const strong = catalog
    .map((link) => ({ link, hits: keywordHits(link, query) }))
    .filter((row) => row.hits > 0 && row.link.kind !== "resource")
    .sort((a, b) => b.hits - a.hits)
    .map((row) => row.link);
  if (strong.length) return dedupeLinks(strong, catalog);

  const [best] = catalog
    .map((link) => ({ link, hits: relatedHits(link, query) }))
    .filter((row) => row.hits > 0)
    .sort((a, b) => b.hits - a.hits);
  return best ? [best.link] : [];
}

export function getSiteLinkById(id: string): SiteLink | undefined {
  return SITE_LINKS.find((l) => l.id === id);
}

export function siteLinkPath(id: string): string {
  const link = getSiteLinkById(id);
  if (!link) throw new Error(`Unknown site link: ${id}`);
  return link.path;
}

export const resourcePaths = {
  blog: (slug: string) => `/resources?view=blog&article=${encodeURIComponent(slug)}`,
  caseStudy: (id: string) => `/resources?view=case-studies&case=${encodeURIComponent(id)}`,
  news: (id: string) => `/resources?view=news&news=${encodeURIComponent(id)}`,
  episode: (id: string, isWebinar = false) =>
    `/resources?view=${isWebinar ? "webinars" : "show"}&episode=${encodeURIComponent(id)}#resources-workspace`,
  role: (slug: string) => `/careers#role-${encodeURIComponent(slug).toLowerCase()}`,
};
