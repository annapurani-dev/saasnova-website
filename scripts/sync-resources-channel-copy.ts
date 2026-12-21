import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { DEFAULT_CHANNEL_COPY, type ResourceChannelKey } from "@/components/resources/channelCopy";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  const page = await prisma.sitePage.findFirst({ where: { slug: "/resources" } });
  if (!page) throw new Error("No /resources page row");

  const before = await prisma.pageSection.findMany({
    where: { pageId: page.id },
    select: { sectionKey: true, name: true, eyebrow: true, headline: true, subtitle: true },
    orderBy: { sortOrder: "asc" },
  });
  console.log("BEFORE", JSON.stringify(before, null, 2));

  for (const key of Object.keys(DEFAULT_CHANNEL_COPY) as ResourceChannelKey[]) {
    const c = DEFAULT_CHANNEL_COPY[key];
    const res = await prisma.pageSection.updateMany({
      where: { pageId: page.id, sectionKey: `channel-${key}` },
      data: { name: c.label, eyebrow: c.eyebrow, headline: c.headline, subtitle: c.subtitle },
    });
    console.log(`channel-${key}: ${res.count} row(s) updated`);
  }

  const cta = await prisma.pageSection.updateMany({
    where: { pageId: page.id, sectionKey: "closing-cta" },
    data: { headline: null, subtitle: null },
  });
  console.log(`closing-cta: ${cta.count} row(s) cleared`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
