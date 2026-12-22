import "dotenv/config";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { BRAND_LOGO_ASSETS, LEGACY_LOGO_PATHS } from "@/lib/brandLogos";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const CONTENT_TABLES = ["page_sections", "site_pages", "global_configs", "case_studies"];

async function upsertLogos() {
  for (const [i, asset] of BRAND_LOGO_ASSETS.entries()) {
    const data = {
      name: asset.name,
      category: asset.category,
      src: asset.src,
      alt: asset.alt,
      fileSize: asset.fileSize,
      dimensions: asset.dimensions ?? null,
      tags: asset.tags,
      inUseLocations: asset.inUseLocations,
      sortOrder: i,
    };
    await prisma.mediaAsset.upsert({
      where: { id: asset.id },
      update: data,
      create: { id: asset.id, ...data },
    });
  }
  console.log(`upserted ${BRAND_LOGO_ASSETS.length} logo assets`);

  const removed = await prisma.mediaAsset.deleteMany({
    where: {
      src: { in: Object.keys(LEGACY_LOGO_PATHS) },
      id: { notIn: BRAND_LOGO_ASSETS.map((a) => a.id) },
    },
  });
  console.log(`removed ${removed.count} superseded legacy logo assets`);
}

async function rewriteContentPaths() {
  for (const table of CONTENT_TABLES) {
    const columns = await prisma.$queryRaw<{ column_name: string; data_type: string }[]>`
      SELECT column_name, data_type FROM information_schema.columns
      WHERE table_schema = current_schema() AND table_name = ${table}
        AND data_type IN ('text', 'jsonb')`;

    for (const { column_name, data_type } of columns) {
      const col = `"${column_name.replace(/"/g, '""')}"`;
      for (const [oldSrc, newSrc] of Object.entries(LEGACY_LOGO_PATHS)) {
        const quotedOld = `"${oldSrc}"`;
        const quotedNew = `"${newSrc}"`;
        const count =
          data_type === "jsonb"
            ? await prisma.$executeRawUnsafe(
                `UPDATE "${table}" SET ${col} = replace(${col}::text, $1, $2)::jsonb WHERE strpos(${col}::text, $1) > 0`,
                quotedOld,
                quotedNew
              )
            : await prisma.$executeRawUnsafe(
                `UPDATE "${table}" SET ${col} = CASE WHEN ${col} = $3 THEN $4 ELSE replace(${col}, $1, $2) END
                 WHERE ${col} = $3 OR strpos(${col}, $1) > 0`,
                quotedOld,
                quotedNew,
                oldSrc,
                newSrc
              );
        if (count > 0) console.log(`${table}.${column_name}: ${oldSrc} -> ${newSrc} (${count})`);
      }
    }
  }
}

async function main() {
  await upsertLogos();
  await rewriteContentPaths();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
