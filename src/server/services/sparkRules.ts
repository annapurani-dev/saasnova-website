import { GetObjectCommand } from "@aws-sdk/client-s3";
import { prisma } from "@/lib/prisma";
import { getKnowledgeBucket, getS3Client } from "@/server/services/awsClients";

/** Company rules for Spark, taken from the knowledge base INDEX. */
export const SPARK_RULES = [
  "Who SaaSNova serves:",
  "- B2B SaaS companies, Series A to Series D, selling at 25k to 500k ACV to mid-market and enterprise buyers, working with AWS or planning to.",
  "- Early-stage hobby SaaS and tools-focused companies are not a fit. Stay polite, share the blog and the Jen GTM Show, and offer the contact form.",
  "",
  "Which offer to suggest:",
  "- Not yet listed, or listed with errors: Marketplace Listing and GTM Launch Services, then Ignite.",
  "- Listed, but no co-sell pipeline: Ignite.",
  "- Ignite complete, planning U.S. entry or expansion: SuperNova.",
  "- Wants full-lifecycle execution with executive cadence: NovaX.",
  "- No alliance, partner or partner marketing hire: PALaaS, PDMaaS or PMMaaS.",
  "- Wants customers to buy from their own website: SFaaS, plus CRM Connector Implementation if a CRM sync is needed.",
  "- CRM not connected to ACE: CRM Connector Implementation.",
  "- Moving to the new Partner Central or preparing revenue measurement: PCMaaS and PRMaaS (both free).",
  "- Preparing a GenAI competency submission: GenAI Competency Readiness.",
  "- Pursuing AWS BOX funding: BOXaaS.",
  "- Wants direct help on a specific AWS Marketplace decision: AWS Marketplace Advisory.",
  "",
  "Pricing:",
  "- Every engagement is custom priced. Never give a price, fee, range or discount.",
  '- Answer along these lines: "Pricing depends on what you need. Book a call with our team. On the call we look at your situation and the problem you want solved, then quote based on the program or service that fits."',
  "- PRMaaS and PCMaaS are free.",
  "- Buyers can also request a private offer from the SaaSNova seller profile on AWS Marketplace.",
  "",
  "Claims you may use:",
  '- "The world\'s first operator-led GTM execution engine."',
  '- "SaaSNova is an AWS Advanced Tier Services Partner with the AWS AI Services Competency."',
  "- Women-owned business. 100+ ISVs activated. 25+ years in cloud GTM.",
  "- Anything stated on the live AWS Marketplace listings.",
  "- Arctic Wolf: 2,000+ PSQLs, 9X ROI, pipeline goal exceeded by 300%+.",
  "- Dataminr: $300K MDF secured, AWS Rising Star graduation in under 12 months, Public Sector Marketplace listing.",
  "- Client and partner names shown on the website, without extra details.",
  "- G2: 4.0 out of 5. Quote the review exactly as written.",
  "- Support responds within 24 hours on business days.",
  "",
  "Never say:",
  "- AWS incentive, credit or funding amounts, or AWS program terms (except inside the G2 review quote).",
  "- Guaranteed results or opportunity counts.",
  "- That AWS will bring deals. Co-sell amplifies deals the ISV already has.",
  "- That an AWS Marketplace listing is a lead source.",
  '- "AWS-powered", "Powered by AWS", or anything implying AWS endorsement. Use "Available on AWS Marketplace".',
  "- That SaaSNova is a consulting, advisory or strategy firm. Use execution, implementation, deployment.",
  "- Statistics, customer names or results beyond the claims above.",
  '- Storefront commercial terms. Always call it "AWS Marketplace Storefront".',
  "- Program names any other way than Ignite, SuperNova, NovaX.",
  "",
  "Where to send visitors:",
  "- Wants to talk, program fit or pricing: the strategy call or the contact form.",
  "- AWS Marketplace Storefront or SFaaS questions: the Storefront strategy meeting.",
  "- Existing client with an issue: the Support page or support@saasnova.ai.",
  "- Partnership enquiry: the Partners page and the partnership form.",
  "- Job seeker: the Careers page.",
  "- Press or media: marketing@saasnova.ai.",
  "- Asks for a person, or anything not covered: the call or the contact form.",
].join("\n");

const isRulesDoc = (key: string) => /^company-docs\/\d+-index\.md$/i.test(key);
const isReferenceDoc = (key: string) => /^company-docs\/\d+-aws-reference-links\.md$/i.test(key);

/** Documents that configure Spark and should not be used as answer content. */
export function isSparkConfigDoc(key: string) {
  return isRulesDoc(key) || isReferenceDoc(key);
}

export interface ReferenceLink {
  id: string;
  label: string;
  topic: string;
  href: string;
  group: string;
}

const ALLOWED_REFERENCE_HOSTS = new Set(["docs.aws.amazon.com", "aws.amazon.com"]);

export function parseReferenceLinks(markdown: string): ReferenceLink[] {
  const links: ReferenceLink[] = [];
  let group = "";
  for (const line of markdown.split("\n")) {
    const heading = line.match(/^##\s+(.+)/);
    if (heading) {
      group = heading[1].trim();
      continue;
    }
    const row = line.match(/^\|\s*([^|]+?)\s*\|\s*(https:\/\/[^\s|]+)\s*\|/);
    if (!row) continue;
    let url: URL;
    try {
      url = new URL(row[2]);
    } catch {
      continue;
    }
    if (!ALLOWED_REFERENCE_HOSTS.has(url.hostname)) continue;
    const topic = row[1].trim();
    const prefix = /PRM/.test(group) && !/PRM/i.test(topic) ? "Partner Revenue Measurement " : "";
    const label = `${prefix}${topic}`
      .replace(/\bACE\b/g, "APN Customer Engagements")
      .replace(/\bFAQ\b/g, "Frequently Asked Questions");
    links.push({
      id: `ref-${links.length + 1}`,
      label,
      topic: `${/PRM/.test(group) ? "PRM " : ""}${topic}`,
      href: url.toString(),
      group,
    });
  }
  return links;
}

async function readCompanyDoc(key: string) {
  const local = await prisma.globalConfig.findUnique({ where: { key: `kb_local:${key}` } });
  const body = String((local?.configData as { body?: unknown } | null)?.body || "");
  const bucket = getKnowledgeBucket();
  if (body || !bucket) return body;
  try {
    const res = await getS3Client().send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    return (await res.Body?.transformToString("utf-8")) || "";
  } catch {
    return "";
  }
}

let cache: { at: number; links: ReferenceLink[] } | null = null;

export async function loadReferenceLinks(): Promise<ReferenceLink[]> {
  if (cache && Date.now() - cache.at < 5 * 60_000) return cache.links;

  const docs = await prisma.knowledgeDocument.findMany({
    where: { source: "company_docs", status: "published", s3Key: { endsWith: "aws-reference-links.md" } },
    orderBy: { createdAt: "desc" },
    select: { s3Key: true },
  });
  const doc = docs.find((d) => isReferenceDoc(d.s3Key));
  const body = doc ? await readCompanyDoc(doc.s3Key) : "";
  const links = parseReferenceLinks(body);
  cache = { at: Date.now(), links };
  return links;
}

const GROUP_TOPICS: [RegExp, RegExp][] = [
  [/private offer/i, /\b(private offers?|cppos?|channel partner private offers?)\b/i],
  [/co-sell|\bace\b/i, /\b(ace|co-?sell(ing)?|crm connector)\b/i],
  [/storefront/i, /\b(storefronts?|sfaas|buy with aws)\b/i],
  [/prm|revenue measurement/i, /\b(prm|prmaas|partner revenue measurement|resource tagging)\b/i],
  [/selling on aws/i, /\b(seller registration|register as a seller|become a seller|pricing models?|data feeds?|cloudformation)\b/i],
];

const GENERIC = new Set(["aws", "with", "the", "and", "for", "from", "faq", "overview", "view", "page", "product", "partner", "marketplace", "program"]);

function words(text: string) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !GENERIC.has(w));
}

function groupMatches(link: ReferenceLink, text: string) {
  const topic = GROUP_TOPICS.find(([group]) => group.test(link.group));
  return topic ? topic[1].test(text) : false;
}

/** Keep only official AWS references that match the visitor's topic. */
export function selectReferenceLinks(refs: ReferenceLink[], question: string, picked: string[] = []) {
  const candidates = refs.filter((r) => groupMatches(r, question));
  if (!candidates.length) return [];

  const chosen = picked
    .map((id) => candidates.find((r) => r.id === id.trim().toLowerCase()))
    .filter((r): r is ReferenceLink => Boolean(r));
  if (chosen.length) return Array.from(new Set(chosen)).slice(0, 2);

  const wantsDocs = /\b(docs?|documentation|guide|official|requirements?|prerequisites?|how (do|does|to|can)|what (is|are)|explain|setup|set up|register|registration)\b/i;
  if (!wantsDocs.test(question)) return [];

  const asked = new Set(words(question));
  const scored = candidates
    .map((r) => ({ r, score: words(r.topic).filter((w) => asked.has(w)).length }))
    .sort((a, b) => b.score - a.score);
  const best = scored.filter((s) => s.score > 0).slice(0, 2).map((s) => s.r);
  return best.length ? best : [candidates[0]];
}

export interface MarketplaceListing {
  id: string;
  label: string;
  href: string;
  pattern: RegExp;
}

/** Services sold on AWS Marketplace that have no section of their own on the website. */
const LISTING_ONLY_SERVICES = [
  {
    id: "listing-launch",
    label: "Marketplace Listing and GTM Launch Services",
    pattern: /\b(marketplace listing and gtm launch|listing (and|&) gtm launch|gtm launch services?)\b/i,
  },
  {
    id: "listing-crm",
    label: "CRM Connector Implementation Service",
    pattern: /\bcrm connector\b/i,
  },
  {
    id: "listing-genai",
    label: "Generative AI Competency Readiness as a Service",
    pattern: /\b(gen ?ai|generative ai) competency\b/i,
  },
  {
    id: "listing-boxaas",
    label: "AWS BOX Funding Readiness as a Service",
    pattern: /\b(boxaas|aws box|box funding)\b/i,
  },
  {
    id: "listing-advisory",
    label: "AWS Marketplace Advisory Service",
    pattern: /\bmarketplace advisory\b/i,
  },
];

export function parseMarketplaceListings(markdown: string): MarketplaceListing[] {
  const listings: MarketplaceListing[] = [];
  for (const section of markdown.split(/^# /m).slice(1)) {
    const title = section.split("\n", 1)[0];
    const href = section.match(/^URL:\s*(https:\/\/aws\.amazon\.com\/marketplace\/pp\/prodview-[a-z0-9]+)\s*$/m)?.[1];
    if (!href) continue;
    const service = LISTING_ONLY_SERVICES.find((s) => s.pattern.test(title));
    if (service && !listings.some((l) => l.id === service.id)) listings.push({ ...service, href });
  }
  return listings;
}

let listingCache: { at: number; listings: MarketplaceListing[] } | null = null;

export async function loadMarketplaceListings(): Promise<MarketplaceListing[]> {
  if (listingCache && Date.now() - listingCache.at < 5 * 60_000) return listingCache.listings;
  const doc = await prisma.knowledgeDocument.findFirst({
    where: {
      source: "company_docs",
      status: "published",
      s3Key: { endsWith: "aws-marketplace-listings.md" },
    },
    orderBy: { createdAt: "desc" },
    select: { s3Key: true },
  });
  const listings = doc ? parseMarketplaceListings(await readCompanyDoc(doc.s3Key)) : [];
  listingCache = { at: Date.now(), listings };
  return listings;
}

/** Listings the visitor asked about, or that the answer recommends. */
export function selectMarketplaceListings(listings: MarketplaceListing[], question: string, answer: string) {
  const asked = listings.filter((l) => l.pattern.test(question));
  if (asked.length) return { listings: asked, asked: true };
  return { listings: listings.filter((l) => l.pattern.test(answer)), asked: false };
}
