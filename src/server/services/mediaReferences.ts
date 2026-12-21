import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

interface ReplaceJsonResult {
  value: unknown;
  changed: boolean;
}

function replaceStringInJsonValue(
  node: unknown,
  oldSrc: string,
  newSrc: string
): ReplaceJsonResult {
  if (typeof node === "string") {
    if (node === oldSrc) {
      return { value: newSrc, changed: true };
    }
    if (node.includes(oldSrc)) {
      return { value: node.split(oldSrc).join(newSrc), changed: true };
    }
    return { value: node, changed: false };
  }

  if (Array.isArray(node)) {
    let anyChanged = false;
    const nextArray = node.map((item) => {
      const res = replaceStringInJsonValue(item, oldSrc, newSrc);
      if (res.changed) anyChanged = true;
      return res.value;
    });
    return { value: anyChanged ? nextArray : node, changed: anyChanged };
  }

  if (node !== null && typeof node === "object") {
    let anyChanged = false;
    const nextObj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      const res = replaceStringInJsonValue(v, oldSrc, newSrc);
      if (res.changed) anyChanged = true;
      nextObj[k] = res.value;
    }
    return { value: anyChanged ? nextObj : node, changed: anyChanged };
  }

  return { value: node, changed: false };
}

export interface MediaReferenceReplaceSummary {
  updatedCount: number;
  updatedTargets: string[];
}

/**
 * Replaces all stored references to `oldSrc` with `newSrc` across
 * pages, sections, global JSON configs, and resource items.
 */
export async function replaceMediaReferencesInDatabase(
  oldSrc: string,
  newSrc: string
): Promise<MediaReferenceReplaceSummary> {
  if (!oldSrc || !newSrc || oldSrc === newSrc) {
    return { updatedCount: 0, updatedTargets: [] };
  }

  const updatedTargets: string[] = [];

  await prisma.$transaction(async (tx) => {
    const pages = await tx.sitePage.findMany({
      include: { sections: true },
    });

    for (const page of pages) {
      if (page.heroImageUrl === oldSrc) {
        await tx.sitePage.update({
          where: { id: page.id },
          data: { heroImageUrl: newSrc },
        });
        updatedTargets.push(`Page: ${page.title} (Hero)`);
      }

      for (const sec of page.sections) {
        const nextImageUrl = sec.imageUrl === oldSrc ? newSrc : sec.imageUrl;
        const cardsRes = sec.cards
          ? replaceStringInJsonValue(sec.cards, oldSrc, newSrc)
          : { value: sec.cards, changed: false };
        const metaRes = sec.meta
          ? replaceStringInJsonValue(sec.meta, oldSrc, newSrc)
          : { value: sec.meta, changed: false };

        if (nextImageUrl !== sec.imageUrl || cardsRes.changed || metaRes.changed) {
          await tx.pageSection.update({
            where: { id: sec.id },
            data: {
              imageUrl: nextImageUrl,
              ...(cardsRes.changed
                ? { cards: cardsRes.value as Prisma.InputJsonValue }
                : {}),
              ...(metaRes.changed
                ? { meta: metaRes.value as Prisma.InputJsonValue }
                : {}),
            },
          });
          updatedTargets.push(`Section: ${page.title} / ${sec.name}`);
        }
      }
    }

    const globals = await tx.globalConfig.findMany();
    for (const globalItem of globals) {
      const configRes = replaceStringInJsonValue(
        globalItem.configData,
        oldSrc,
        newSrc
      );
      if (configRes.changed) {
        await tx.globalConfig.update({
          where: { key: globalItem.key },
          data: {
            configData: configRes.value as Prisma.InputJsonValue,
          },
        });
        updatedTargets.push(`Global: ${globalItem.key}`);
      }
    }

    const blogs = await tx.blogPost.findMany();
    for (const blog of blogs) {
      const nextImage = blog.image === oldSrc ? newSrc : blog.image;
      const nextAvatar =
        blog.authorAvatar === oldSrc ? newSrc : blog.authorAvatar;
      const nextHtml =
        blog.htmlContent && blog.htmlContent.includes(oldSrc)
          ? blog.htmlContent.split(oldSrc).join(newSrc)
          : blog.htmlContent;

      if (
        nextImage !== blog.image ||
        nextAvatar !== blog.authorAvatar ||
        nextHtml !== blog.htmlContent
      ) {
        await tx.blogPost.update({
          where: { id: blog.id },
          data: {
            image: nextImage,
            authorAvatar: nextAvatar,
            htmlContent: nextHtml,
          },
        });
        updatedTargets.push(`Blog: ${blog.title}`);
      }
    }

    const caseStudies = await tx.caseStudy.findMany();
    for (const cs of caseStudies) {
      const nextLogo = cs.logo === oldSrc ? newSrc : cs.logo;
      const nextFull =
        cs.fullContent && cs.fullContent.includes(oldSrc)
          ? cs.fullContent.split(oldSrc).join(newSrc)
          : cs.fullContent;
      if (nextLogo !== cs.logo || nextFull !== cs.fullContent) {
        await tx.caseStudy.update({
          where: { id: cs.id },
          data: { logo: nextLogo, fullContent: nextFull },
        });
        updatedTargets.push(`Case Study: ${cs.client}`);
      }
    }

    const events = await tx.eventItem.findMany();
    for (const ev of events) {
      if (ev.image === oldSrc) {
        await tx.eventItem.update({
          where: { id: ev.id },
          data: { image: newSrc },
        });
        updatedTargets.push(`Event: ${ev.title}`);
      }
    }

    const newsItems = await tx.newsItem.findMany();
    for (const item of newsItems) {
      if (item.image === oldSrc) {
        await tx.newsItem.update({
          where: { id: item.id },
          data: { image: newSrc },
        });
        updatedTargets.push(`News: ${item.title}`);
      }
    }
  });

  return {
    updatedCount: updatedTargets.length,
    updatedTargets,
  };
}
