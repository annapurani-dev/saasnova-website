import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { serializeCareerRole } from "@/server/services/serializers";
import { recordAuditLog } from "@/server/services/audit";
import { invalidateCacheTags } from "@/server/services/revalidate";

const rolePatchSchema = z.object({
  code: z.string().trim().min(1).max(40).optional(),
  shortRegion: z.string().trim().min(1).max(80).optional(),
  title: z.string().trim().min(2).max(160).optional(),
  fullTitle: z.string().trim().min(2).max(200).optional(),
  applyOption: z.string().trim().min(2).max(160).optional(),
  cardLocation: z.string().trim().min(1).max(120).optional(),
  detailLocation: z.string().trim().min(1).max(160).optional(),
  workMode: z.string().trim().min(1).max(80).optional(),
  ecosystems: z.array(z.string().trim()).optional(),
  cardSummary: z.string().trim().min(2).optional(),
  aboutRole: z.string().trim().min(2).optional(),
  ownership: z
    .array(
      z.object({
        title: z.string().trim(),
        bullets: z.array(z.string().trim()),
      })
    )
    .optional(),
  whoYouAreIntro: z.string().trim().optional().nullable(),
  whoYouAre: z.array(z.string().trim()).optional(),
  whoYouAreOutro: z.string().trim().optional().nullable(),
  workEnvironment: z.array(z.string().trim()).optional().nullable(),
  whatYouWillGain: z
    .array(
      z.object({
        label: z.string().trim(),
        description: z.string().trim(),
      })
    )
    .optional(),
  howToApply: z.string().trim().optional(),
  accent: z.enum(["sky", "pink", "amber", "slate"]).optional(),
  status: z.enum(["published", "draft", "scheduled"]).optional(),
  sortOrder: z.number().int().optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = rolePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid career role payload." },
        { status: 400 }
      );
    }

    const existing = await prisma.careerRole.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Career role not found." }, { status: 404 });
    }

    const d = parsed.data;
    const updated = await prisma.careerRole.update({
      where: { id },
      data: {
        code: d.code ?? existing.code,
        shortRegion: d.shortRegion ?? existing.shortRegion,
        title: d.title ?? existing.title,
        fullTitle: d.fullTitle ?? existing.fullTitle,
        applyOption: d.applyOption ?? existing.applyOption,
        cardLocation: d.cardLocation ?? existing.cardLocation,
        detailLocation: d.detailLocation ?? existing.detailLocation,
        workMode: d.workMode ?? existing.workMode,
        ecosystems: d.ecosystems ?? existing.ecosystems,
        cardSummary: d.cardSummary ?? existing.cardSummary,
        aboutRole: d.aboutRole ?? existing.aboutRole,
        ownership: d.ownership ?? (existing.ownership as object),
        whoYouAreIntro:
          d.whoYouAreIntro !== undefined ? d.whoYouAreIntro : existing.whoYouAreIntro,
        whoYouAre: d.whoYouAre ?? (existing.whoYouAre as object),
        whoYouAreOutro:
          d.whoYouAreOutro !== undefined ? d.whoYouAreOutro : existing.whoYouAreOutro,
        workEnvironment:
          d.workEnvironment !== undefined
            ? d.workEnvironment ?? undefined
            : existing.workEnvironment ?? undefined,
        whatYouWillGain:
          d.whatYouWillGain ?? (existing.whatYouWillGain as object),
        howToApply: d.howToApply ?? existing.howToApply,
        accent: d.accent ?? existing.accent,
        status: d.status ?? existing.status,
        sortOrder: d.sortOrder ?? existing.sortOrder,
      },
    });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "CONTENT_UPDATE",
      entityType: "Page Content",
      targetEntity: `/careers (${updated.title})`,
      changeSummary: `Updated career role "${updated.title}"`,
    });

    invalidateCacheTags(["careers"], ["/careers"]);

    return NextResponse.json({ ok: true, role: serializeCareerRole(updated) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update career role." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.careerRole.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Career role not found." }, { status: 404 });
    }

    await prisma.careerRole.delete({ where: { id } });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "CONTENT_UPDATE",
      entityType: "Page Content",
      targetEntity: `/careers (${existing.title})`,
      changeSummary: `Deleted career role "${existing.title}"`,
    });

    invalidateCacheTags(["careers"], ["/careers"]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete career role." },
      { status: 500 }
    );
  }
}
