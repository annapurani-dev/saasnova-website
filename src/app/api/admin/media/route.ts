import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { mediaCreateSchema } from "@/server/validation/schemas";
import { serializeMediaAsset } from "@/server/services/serializers";
import { recordAuditLog } from "@/server/services/audit";
import { invalidateCacheTags } from "@/server/services/revalidate";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const assets = await prisma.mediaAsset.findMany({
    orderBy: [{ sortOrder: "asc" }, { uploadedAt: "desc" }],
  });

  return NextResponse.json({ assets: assets.map(serializeMediaAsset) });
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json().catch(() => null);
    const parsed = mediaCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid media asset payload." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const asset = await prisma.mediaAsset.create({
      data: {
        name: d.name,
        category: d.category,
        src: d.src,
        s3Key: d.s3Key ?? null,
        alt: d.alt,
        fileSize: d.fileSize,
        dimensions: d.dimensions ?? null,
        tags: d.tags,
        inUseLocations: d.inUseLocations,
      },
    });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "ASSET_UPLOAD",
      entityType: "Media Vault",
      targetEntity: asset.name,
      changeSummary: `Registered media asset '${asset.name}' (${asset.category})`,
      request,
    }).catch(() => {});

    invalidateCacheTags(["media", `media:${asset.category}`, "media:all"]);

    return NextResponse.json(
      { asset: serializeMediaAsset(asset) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create media asset." },
      { status: 500 }
    );
  }
}
