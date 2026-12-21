import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { recordAuditLog } from "@/server/services/audit";
import { invalidateCacheTags } from "@/server/services/revalidate";

const ALLOWED_GLOBAL_KEYS = new Set([
  "announcement_strip",
  "global_header",
  "global_footer",
  "resource_spotlight",
  "partners_registry",
  "careers_config",
  "home_testimonials",
  "final_cta",
  "home_solutions_hub",
  "home_execution_engine",
  "home_storefront",
  "about_page_data",
  "solutions_data",
]);

const GLOBAL_REVALIDATE_PATHS: Record<string, string[]> = {
  announcement_strip: ["/"],
  global_header: ["/"],
  global_footer: ["/"],
  about_page_data: ["/about"],
  partners_registry: ["/partners"],
  final_cta: ["/", "/resources"],
  solutions_data: [
    "/solutions/storefront",
    "/solutions/growth-programs",
    "/solutions/fractional-operators",
    "/solutions/systems-ops",
  ],
};

export async function PUT(
  request: Request,
  context: { params: Promise<{ key: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { key } = await context.params;
    if (!ALLOWED_GLOBAL_KEYS.has(key)) {
      return NextResponse.json(
        { error: "Unsupported global configuration key." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Configuration object payload is required." },
        { status: 400 }
      );
    }

    const configData = (body.configData ?? body) as object;

    const updated = await prisma.globalConfig.upsert({
      where: { key },
      update: {
        configData,
        updatedBy: auth.session.fullName,
      },
      create: {
        key,
        configData,
        updatedBy: auth.session.fullName,
      },
    });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "SETTINGS_CHANGE",
      entityType: "Page Content",
      targetEntity: `Global Config (${key})`,
      changeSummary: `Updated site-wide configuration '${key}'`,
      request,
    }).catch(() => {});

    invalidateCacheTags(
      ["globals", `global:${key}`],
      GLOBAL_REVALIDATE_PATHS[key] ?? ["/"]
    );

    return NextResponse.json({
      key: updated.key,
      configData: updated.configData,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to save global configuration." },
      { status: 500 }
    );
  }
}
