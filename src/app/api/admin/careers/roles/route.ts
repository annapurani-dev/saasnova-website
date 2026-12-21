import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { serializeCareerRole } from "@/server/services/serializers";
import { recordAuditLog } from "@/server/services/audit";
import { invalidateCacheTags } from "@/server/services/revalidate";

const roleSchema = z.object({
  slug: z.string().trim().min(2).max(80).optional(),
  code: z.string().trim().min(1).max(40),
  shortRegion: z.string().trim().min(1).max(80),
  title: z.string().trim().min(2).max(160),
  fullTitle: z.string().trim().min(2).max(200),
  applyOption: z.string().trim().min(2).max(160),
  cardLocation: z.string().trim().min(1).max(120),
  detailLocation: z.string().trim().min(1).max(160),
  workMode: z.string().trim().min(1).max(80),
  ecosystems: z.array(z.string().trim()).default(["AWS"]),
  cardSummary: z.string().trim().min(2),
  aboutRole: z.string().trim().min(2),
  ownership: z
    .array(
      z.object({
        title: z.string().trim(),
        bullets: z.array(z.string().trim()),
      })
    )
    .default([]),
  whoYouAreIntro: z.string().trim().optional().nullable(),
  whoYouAre: z.array(z.string().trim()).default([]),
  whoYouAreOutro: z.string().trim().optional().nullable(),
  workEnvironment: z.array(z.string().trim()).optional().nullable(),
  whatYouWillGain: z
    .array(
      z.object({
        label: z.string().trim(),
        description: z.string().trim(),
      })
    )
    .default([]),
  howToApply: z.string().trim().default("Apply directly via the form or connect with our team on LinkedIn."),
  accent: z.enum(["sky", "pink", "amber", "slate"]).default("sky"),
  status: z.enum(["published", "draft", "scheduled"]).default("published"),
  sortOrder: z.number().int().optional(),
});

function toSlug(val: string): string {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const roles = await prisma.careerRole.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ roles: roles.map(serializeCareerRole) });
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json().catch(() => null);
    const parsed = roleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid career role payload." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = d.slug ? toSlug(d.slug) : toSlug(d.title) || "open-role";
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const created = await prisma.careerRole.create({
      data: {
        slug: uniqueSlug,
        code: d.code,
        shortRegion: d.shortRegion,
        title: d.title,
        fullTitle: d.fullTitle,
        applyOption: d.applyOption,
        cardLocation: d.cardLocation,
        detailLocation: d.detailLocation,
        workMode: d.workMode,
        ecosystems: d.ecosystems,
        cardSummary: d.cardSummary,
        aboutRole: d.aboutRole,
        ownership: d.ownership,
        whoYouAreIntro: d.whoYouAreIntro ?? null,
        whoYouAre: d.whoYouAre,
        whoYouAreOutro: d.whoYouAreOutro ?? null,
        workEnvironment: d.workEnvironment ?? undefined,
        whatYouWillGain: d.whatYouWillGain,
        howToApply: d.howToApply,
        accent: d.accent,
        status: d.status,
        sortOrder: d.sortOrder ?? 99,
      },
    });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "CONTENT_UPDATE",
      entityType: "Page Content",
      targetEntity: `/careers (${created.title})`,
      changeSummary: `Created career role "${created.title}" (${created.code})`,
    });

    invalidateCacheTags(["careers"], ["/careers"]);

    return NextResponse.json(
      { ok: true, role: serializeCareerRole(created) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create career role." },
      { status: 500 }
    );
  }
}
