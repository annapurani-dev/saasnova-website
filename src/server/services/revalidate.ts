import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export function invalidateCacheTags(tags: string[], paths: string[] = []) {
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of paths) {
    revalidatePath(path);
  }

  // Mark chatbot knowledge as stale when published content changes
  const contentTags = new Set(["pages", "globals", "resources"]);
  if (tags.some((t) => contentTags.has(t) || t.startsWith("page:") || t.startsWith("global:"))) {
    void prisma.ragIndexState
      .upsert({
        where: { id: "default" },
        create: { id: "default", vectorDbStatus: "stale" },
        update: { vectorDbStatus: "stale" },
      })
      .catch(() => undefined);
  }
}
