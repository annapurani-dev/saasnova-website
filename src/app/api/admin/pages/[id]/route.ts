import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { pageUpdateSchema } from "@/server/validation/schemas";
import { serializeSitePage } from "@/server/services/serializers";
import { recordAuditLog } from "@/server/services/audit";
import { invalidateCacheTags } from "@/server/services/revalidate";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const page = await prisma.sitePage.findUnique({
    where: { id },
    include: { sections: { orderBy: { sortOrder: "asc" } } },
  });

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  return NextResponse.json({ page: serializeSitePage(page) });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = pageUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid page update payload." },
        { status: 400 }
      );
    }

    const existing = await prisma.sitePage.findUnique({
      where: { id },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    const data = parsed.data;

    await prisma.$transaction(async (tx) => {
      await tx.sitePage.update({
        where: { id },
        data: {
          title: data.title ?? existing.title,
          heroEyebrow:
            data.heroEyebrow !== undefined ? data.heroEyebrow : existing.heroEyebrow,
          heroTitle: data.heroTitle ?? existing.heroTitle,
          heroSubtitle: data.heroSubtitle ?? existing.heroSubtitle,
          heroCtaText:
            data.heroCtaText !== undefined ? data.heroCtaText : existing.heroCtaText,
          heroCtaLink:
            data.heroCtaLink !== undefined ? data.heroCtaLink : existing.heroCtaLink,
          heroSecondaryCtaText:
            data.heroSecondaryCtaText !== undefined
              ? data.heroSecondaryCtaText
              : existing.heroSecondaryCtaText,
          heroSecondaryCtaLink:
            data.heroSecondaryCtaLink !== undefined
              ? data.heroSecondaryCtaLink
              : existing.heroSecondaryCtaLink,
          heroImageUrl:
            data.heroImageUrl !== undefined ? data.heroImageUrl : existing.heroImageUrl,
          metaTitle:
            data.metaTitle !== undefined ? data.metaTitle : existing.metaTitle,
          metaDescription: data.metaDescription ?? existing.metaDescription,
          status: data.status ?? existing.status,
          updatedBy: auth.session.fullName,
        },
      });

      if (data.sections) {
        const incomingKeys = new Set(data.sections.map((s) => s.id));
        await tx.pageSection.deleteMany({
          where: {
            pageId: id,
            sectionKey: { notIn: Array.from(incomingKeys) },
          },
        });

        for (let index = 0; index < data.sections.length; index++) {
          const sec = data.sections[index];
          await tx.pageSection.upsert({
            where: {
              pageId_sectionKey: { pageId: id, sectionKey: sec.id },
            },
            update: {
              sortOrder: index,
              name: sec.name,
              eyebrow: sec.eyebrow ?? null,
              headline: sec.headline ?? null,
              subtitle: sec.subtitle ?? null,
              body: sec.body ?? null,
              bullets: sec.bullets ?? undefined,
              ctaText: sec.ctaText ?? null,
              ctaLink: sec.ctaLink ?? null,
              imageUrl: sec.imageUrl ?? null,
              imageAlt: sec.imageAlt ?? null,
              cards: sec.cards ? (sec.cards as object) : undefined,
              meta: sec.meta ? (sec.meta as object) : undefined,
            },
            create: {
              pageId: id,
              sectionKey: sec.id,
              sortOrder: index,
              name: sec.name,
              eyebrow: sec.eyebrow ?? null,
              headline: sec.headline ?? null,
              subtitle: sec.subtitle ?? null,
              body: sec.body ?? null,
              bullets: sec.bullets ?? undefined,
              ctaText: sec.ctaText ?? null,
              ctaLink: sec.ctaLink ?? null,
              imageUrl: sec.imageUrl ?? null,
              imageAlt: sec.imageAlt ?? null,
              cards: sec.cards ? (sec.cards as object) : undefined,
              meta: sec.meta ? (sec.meta as object) : undefined,
            },
          });
        }
      }
    });

    const updated = await prisma.sitePage.findUniqueOrThrow({
      where: { id },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "CONTENT_UPDATE",
      entityType: "Page Content",
      targetEntity: existing.slug,
      changeSummary: `Updated page '${updated.title}' (${updated.status})`,
      previousValue: existing.heroTitle,
      newValue: updated.heroTitle,
      request,
    }).catch(() => {});

    const paths = existing.slug.startsWith("/") ? [existing.slug] : [];
    invalidateCacheTags(["pages", `page:${existing.slug}`], paths);

    return NextResponse.json({ page: serializeSitePage(updated) });
  } catch {
    return NextResponse.json(
      { error: "Unable to update page." },
      { status: 500 }
    );
  }
}
