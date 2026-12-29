import { prisma } from "@/lib/prisma";
import {
  SITE_LINKS,
  dedupeLinks,
  getSiteLinkById,
  keywordHits,
  relatedHits,
  resourcePaths,
  type SiteLink,
} from "@/lib/siteLinks";

const STOP_WORDS = new Set(
  "about after again against also been before being between could does from have into just more most only other over should such than that their them then there these they this those through under very what when where which while with would your your saasnova saas isv isvs cloud aws marketplace company companies team teams why how".split(" ")
);

function topicWords(text: string) {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length > 3 && !STOP_WORDS.has(w))
    )
  );
}

function shortLabel(text: string, max = 48) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 20 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

/** Static pages and sections plus every published article, case study, news item, episode and job. */
export async function loadSiteCatalog(): Promise<SiteLink[]> {
  const published = { status: "published" as const };
  const [blogs, cases, news, episodes, roles] = await Promise.all([
    prisma.blogPost.findMany({ where: published, select: { slug: true, title: true, shortTitle: true, summary: true } }),
    prisma.caseStudy.findMany({ where: published, select: { id: true, client: true, title: true } }),
    prisma.newsItem.findMany({ where: published, select: { id: true, title: true, summary: true } }),
    prisma.showEpisode.findMany({ where: published, select: { id: true, title: true, description: true, isWebinar: true } }),
    prisma.careerRole.findMany({ where: published, select: { slug: true, title: true, fullTitle: true } }),
  ]);

  const dynamic: SiteLink[] = [
    ...blogs.map((b) => ({
      id: `blog-${b.slug}`,
      label: shortLabel(b.shortTitle || b.title),
      path: resourcePaths.blog(b.slug),
      summary: `Blog article: ${b.title}`,
      keywords: topicWords(b.title),
      parentId: "resources-blog",
      kind: "resource" as const,
    })),
    ...cases.map((c) => ({
      id: `case-${c.id}`,
      label: `${c.client} Case Study`,
      path: resourcePaths.caseStudy(c.id),
      summary: `Case study: ${c.title}`,
      keywords: [c.client.toLowerCase()],
      parentId: "resources-cases",
      kind: "offering" as const,
    })),
    ...news.map((n) => ({
      id: `news-${n.id}`,
      label: shortLabel(n.title),
      path: resourcePaths.news(n.id),
      summary: `News: ${n.title}`,
      keywords: topicWords(n.title),
      parentId: "resources-news",
      kind: "resource" as const,
    })),
    ...episodes.map((e) => ({
      id: `episode-${e.id}`,
      label: shortLabel(e.title),
      path: resourcePaths.episode(e.id, e.isWebinar),
      summary: `${e.isWebinar ? "Webinar" : "Show episode"}: ${e.title}`,
      keywords: topicWords(e.title),
      parentId: e.isWebinar ? "resources-webinars" : "resources-show",
      kind: "resource" as const,
    })),
    ...roles.map((r) => ({
      id: `role-${r.slug.toLowerCase()}`,
      label: shortLabel(r.fullTitle || r.title),
      path: resourcePaths.role(r.slug),
      summary: `Job opening: ${r.fullTitle || r.title}`,
      keywords: [(r.title || r.fullTitle).toLowerCase()],
      parentId: "careers-roles",
      kind: "offering" as const,
    })),
  ];

  return [...SITE_LINKS, ...dynamic];
}

/** Resolve the site link for a knowledge-base source, including files exported before section tags. */
export function resolveSourceLink(
  catalog: SiteLink[],
  source: { key: string; pageUrl?: string | null }
): SiteLink | undefined {
  const { key } = source;
  if (!key.startsWith("website/") || key.startsWith("website/site-wide/")) return undefined;

  const legacyGlobals: Record<string, string> = {
    "website/globals/about_page_data.md": "about",
    "website/globals/careers_config.md": "careers",
    "website/globals/partners_registry.md": "partners-alliances",
  };
  if (key.startsWith("website/globals/") || key === "website/sitemap-links.md") {
    return legacyGlobals[key] ? getSiteLinkById(legacyGlobals[key]) : undefined;
  }

  const byPath = new Map(catalog.map((l) => [l.path, l]));
  const byId = new Map(catalog.map((l) => [l.id, l]));

  const section = key.match(/^website\/pages\/.+\/([a-z0-9-]+)\.md$/);
  if (section) {
    const link = byId.get(section[1]);
    if (link?.parentId || section[1] === "storefront") {
      const pagePrefix = key.slice(0, key.length - section[1].length - 4);
      if (pagePrefix !== "website/pages/solutions") return link;
    }
  }

  const resource = key.match(/^website\/resources\/(blog|case|news|episode|event|webinar)-(.+)\.md$/);
  if (resource) {
    const [, kind, id] = resource;
    if (kind === "event") return byId.get("resources-events");
    if (kind === "webinar") return byId.get("resources-webinars");
    return byId.get(`${kind}-${id}`);
  }

  const career = key.match(/^website\/careers\/(.+)\.md$/);
  if (career) return byId.get(`role-${career[1].toLowerCase()}`);

  if (source.pageUrl && byPath.has(source.pageUrl)) return byPath.get(source.pageUrl);

  const page = key.match(/^website\/pages\/(.+)\.md$/);
  if (page) {
    const slug = page[1] === "home" ? "/" : `/${page[1]}`;
    if (slug === "/partners") return byId.get("partners-cloud");
    return catalog.find((l) => !l.parentId && l.path.split("#")[0] === slug);
  }
  return undefined;
}

function isResourceRelevant(link: SiteLink, question: string, answer: string) {
  const needed = Math.min(2, link.keywords.length);
  if (needed === 0) return false;
  return keywordHits(link, question) >= needed || keywordHits(link, answer) >= Math.min(3, link.keywords.length);
}

function isRelevant(link: SiteLink, question: string, answer: string, catalog: SiteLink[]) {
  if (link.kind === "resource") return isResourceRelevant(link, question, answer);
  if (keywordHits(link, question) > 0) return true;
  if (link.kind === "offering") return keywordHits(link, answer) > 0;
  if (keywordHits(link, answer) > 0 && link.kind !== "page") return true;
  if (relatedHits(link, question) > 0) return true;
  // A parent page is relevant when the conversation covers its sections.
  return catalog.some(
    (child) =>
      child.parentId === link.id &&
      child.kind !== "resource" &&
      (keywordHits(child, question) > 0 || keywordHits(child, answer) > 0)
  );
}

const SMALL_TALK =
  /^\s*(hi|hello|hey|hiya|thanks|thank you|thx|ok|okay|great|cool|perfect|awesome|got it|bye|goodbye|good (morning|afternoon|evening)|how are you)(\s+(there|spark|so much|a lot|very much))?([\s,!.]+(that('?s| was| is)?\s+)?(really |very |so )?(helpful|great|useful|perfect|clear|thanks|thank you))?[\s!.,?]*$/i;

export function isSmallTalk(text: string) {
  return SMALL_TALK.test(text);
}

export function selectRelevantLinks(input: {
  catalog: SiteLink[];
  question: string;
  answer: string;
  picked?: string[];
  sources?: SiteLink[];
  contextHint?: string;
}): SiteLink[] {
  const { catalog, question, answer, picked = [], sources = [], contextHint = "" } = input;
  if (isSmallTalk(question)) return [];

  const byId = new Map(catalog.map((l) => [l.id, l]));
  const byPath = new Map(catalog.map((l) => [l.path, l]));
  const byLabel = new Map(catalog.map((l) => [l.label.toLowerCase(), l]));

  const chosen: SiteLink[] = [];
  for (const raw of picked) {
    const key = raw.trim();
    const link = byId.get(key.toLowerCase()) || byPath.get(key) || byLabel.get(key.toLowerCase());
    if (link && isRelevant(link, question, answer, catalog)) chosen.push(link);
  }

  for (const link of catalog) {
    if (link.kind === "resource" || link.id === "home") continue;
    if (keywordHits(link, question) > 0) {
      chosen.push(link);
    } else if (link.kind === "offering" && keywordHits(link, answer) > 0) {
      chosen.push(link);
    }
  }

  if (chosen.length) return dedupeLinks(chosen, catalog);

  // Fallback: the closest topical page from the source material.
  const fromSource = sources.find(
    (s) =>
      s.id !== "home" &&
      s.kind !== "resource" &&
      (keywordHits(s, `${question}\n${answer}`) > 0 || relatedHits(s, `${question}\n${answer}`) > 0)
  );
  if (fromSource) return [fromSource];

  const topic = `${question}\n${answer}`;
  const bestRelated = catalog
    .map((link) => ({ link, score: relatedHits(link, question) * 2 + relatedHits(link, answer) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)[0];
  if (bestRelated) return [bestRelated.link];

  const loosePicked = picked
    .map((id) => byId.get(id.trim().toLowerCase()))
    .filter((l): l is SiteLink => Boolean(l && l.kind !== "resource" && l.id !== "home"));
  if (loosePicked.length && contextHint) {
    const grounded = loosePicked.find(
      (l) => keywordHits(l, contextHint) > 0 || topicWords(l.summary).some((w) => topic.toLowerCase().includes(w))
    );
    if (grounded) return [grounded];
  }
  return [];
}

/** Remove links, front matter and markup noise from retrieved context before the model sees it. */
export function cleanContext(text: string) {
  return text
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^(URL|Path|source_doc|source_url|url):.*$/gim, "")
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|\/|mailto:)[^)]*\)/g, "$1")
    .replace(/<?https?:\/\/[^\s)>\]]+>?/g, "")
    .replace(/<\/?[a-z][^>]*>/gi, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const PATH_PATTERN = /(^|[\s(`"'“])(\/[a-z0-9][a-z0-9_\-]*(?:\/[a-z0-9_\-]+)*(?:\?[^\s)`"']*)?(?:#[a-z0-9_\-]+)?)/gi;

/** Split the model's hidden page picks from the visible reply and strip any raw links. */
export function parseModelReply(raw: string, catalog: SiteLink[]) {
  const picked: string[] = [];
  let offerCall = false;
  let offTopic = false;
  let notCovered = false;
  let text = raw.replace(/<thinking>[\s\S]*?<\/thinking>/gi, "").replace(/<\/?response>/gi, "");

  text = text.replace(/\[\[?\s*OFF[_\s-]?TOPIC\s*\]?\]?/gi, () => {
    offTopic = true;
    return "";
  });
  text = text.replace(/\[\[?\s*NOT[_\s-]?COVERED\s*\]?\]?/gi, () => {
    notCovered = true;
    return "";
  });
  text = text.replace(/\[\[\s*PAGES?\s*:?([^\]]*)\]?\]?/gi, (_, list: string) => {
    for (const item of list.split(/[,\n]/).map((s) => s.replace(/[`*]/g, "").trim()).filter(Boolean)) {
      if (/^off[_\s-]?topic$/i.test(item)) offTopic = true;
      else if (/^not[_\s-]?covered$/i.test(item)) notCovered = true;
      else picked.push(item);
    }
    return "";
  });
  text = text.replace(/\[\[\s*OFFER_CALL\s*\]?\]?/gi, () => {
    offerCall = true;
    return "";
  });

  const byPath = new Map(catalog.map((l) => [l.path, l]));
  const remember = (path: string) => {
    const link = byPath.get(path);
    if (link) picked.push(link.id);
    return link;
  };

  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => {
    const link = remember(href);
    return link ? link.label : label;
  });

  const lines: string[] = [];
  let inLinkList = false;
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (
      /^[*#\s]*(recommended|suggested|related|useful)\s+(website|site|web)?\s*(paths?|pages?|links?|sections?)\b/i.test(trimmed) ||
      /^(pages?|links?)\s*:/i.test(trimmed)
    ) {
      inLinkList = true;
      for (const m of trimmed.matchAll(PATH_PATTERN)) remember(m[2]);
      continue;
    }
    if (inLinkList) {
      if (!trimmed) continue;
      if (/^[-*•\d]/.test(trimmed) && /(https?:\/\/|(^|[\s(`])\/[a-z0-9])/i.test(trimmed)) {
        for (const m of trimmed.matchAll(PATH_PATTERN)) remember(m[2]);
        continue;
      }
      inLinkList = false;
    }
    lines.push(line);
  }
  text = lines.join("\n");

  // Sentences built around an unusable link read poorly once it is removed, so drop them.
  text = text
    .split("\n")
    .map((line) =>
      line
        .split(/(?<=[.!?])\s+/)
        .filter((sentence) => {
          const hasUrl = /(https?:\/\/|www\.)\S+/i.test(sentence);
          const paths = Array.from(sentence.matchAll(PATH_PATTERN), (m) => m[2]);
          const unknown = paths.some((p) => !remember(p));
          return !hasUrl && !unknown;
        })
        .join(" ")
    )
    .filter((line, i, all) => !/^\s*[-*•]\s*$/.test(line) && !(line === "" && all[i - 1] === ""))
    .join("\n");

  text = text
    .replace(PATH_PATTERN, (_, lead: string, path: string) => `${lead}${byPath.get(path)!.label}`)
    .replace(/\[\[[^\n]*$/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\(\s*\)/g, "")
    .replace(/[ \t]+([,.](?!\w))/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return { text, picked, offerCall, offTopic, notCovered };
}
