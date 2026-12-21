import { NextResponse } from "next/server";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { recordAuditLog } from "@/server/services/audit";
import { replaceMediaReferencesInDatabase } from "@/server/services/mediaReferences";
import { invalidateCacheTags } from "@/server/services/revalidate";
import { serializeMediaAsset } from "@/server/services/serializers";
import { mediaUpdateSchema } from "@/server/validation/schemas";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
    }

    const rawBody = await request.json();
    const parsed = mediaUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid media update payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updated = await prisma.mediaAsset.update({
      where: { id },
      data: {
        name: data.name ?? existing.name,
        category: data.category ?? existing.category,
        src: data.src ?? existing.src,
        s3Key: data.s3Key !== undefined ? data.s3Key : existing.s3Key,
        alt: data.alt ?? existing.alt,
        fileSize: data.fileSize ?? existing.fileSize,
        dimensions: data.dimensions !== undefined ? data.dimensions : existing.dimensions,
        tags: data.tags ?? existing.tags,
        inUseLocations: data.inUseLocations ?? existing.inUseLocations,
      },
    });

    let referenceSummary = { updatedCount: 0, updatedTargets: [] as string[] };
    const srcChanged = Boolean(data.src && data.src !== existing.src);

    if (data.replaceReferences && srcChanged && data.src) {
      referenceSummary = await replaceMediaReferencesInDatabase(existing.src, data.src);
      invalidateCacheTags([
        "media",
        "pages",
        "globals",
        "resources",
        "partners",
      ]);
    } else {
      invalidateCacheTags(["media"]);
    }

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: srcChanged && data.replaceReferences ? "CONTENT_UPDATE" : "ASSET_UPLOAD",
      entityType: "Media Vault",
      targetEntity: updated.name,
      changeSummary:
        referenceSummary.updatedCount > 0
          ? `Updated asset "${updated.name}" and synced ${referenceSummary.updatedCount} live site reference(s)`
          : `Updated media asset "${updated.name}"`,
      previousValue: existing.src,
      newValue: updated.src,
      request,
    });

    return NextResponse.json({
      asset: serializeMediaAsset(updated),
      replacedReferences: referenceSummary,
    });
  } catch (error) {
    console.error("Failed to update media asset:", error);
    return NextResponse.json({ error: "Failed to update media asset." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
    }

    await prisma.mediaAsset.delete({ where: { id } });

    // Remove locally uploaded file if no other asset record references it
    if (existing.src.startsWith("/uploads/media/")) {
      const remainingSameSrc = await prisma.mediaAsset.count({
        where: { src: existing.src },
      });
      if (remainingSameSrc === 0) {
        const safeFilename = path.basename(existing.src);
        const filePath = path.join(process.cwd(), "public", "uploads", "media", safeFilename);
        await unlink(filePath).catch(() => undefined);
      }
    }

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "ASSET_UPLOAD",
      entityType: "Media Vault",
      targetEntity: existing.name,
      changeSummary: `Deleted asset ${existing.src} from Media Vault`,
      previousValue: existing.src,
      request,
    });

    invalidateCacheTags(["media"]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete media asset:", error);
    return NextResponse.json({ error: "Failed to delete media asset." }, { status: 500 });
  }
}
