import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { requireAdminSession } from "@/server/auth/session";
import { getAwsRegion, getS3Client } from "@/server/services/awsClients";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_EXT_MAP: Record<string, { ext: string; mime: string }> = {
  "image/png": { ext: "png", mime: "image/png" },
  "image/jpeg": { ext: "jpg", mime: "image/jpeg" },
  "image/jpg": { ext: "jpg", mime: "image/jpeg" },
  "image/webp": { ext: "webp", mime: "image/webp" },
  "image/svg+xml": { ext: "svg", mime: "image/svg+xml" },
  "image/gif": { ext: "gif", mime: "image/gif" },
  "image/avif": { ext: "avif", mime: "image/avif" },
};

const VALID_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp", "svg", "gif", "avif"]);

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.max(1, Math.round(kb))} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function sanitizeBaseName(originalName: string): string {
  const rawBase = originalName.replace(/\.[^.]+$/, "");
  const cleaned = rawBase
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || "media-asset";
}

function hasValidImageHeader(buffer: Buffer, ext: string): boolean {
  if (buffer.length === 0) return false;
  if (ext === "png") {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === "jpg" || ext === "jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === "gif") {
    const header = buffer.subarray(0, 6).toString("ascii");
    return header === "GIF87a" || header === "GIF89a";
  }
  if (ext === "webp") {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (ext === "svg") {
    const snippet = buffer.subarray(0, 512).toString("utf8").trimStart().toLowerCase();
    return snippet.includes("<svg");
  }
  if (ext === "avif") {
    return buffer.length >= 12 && buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }
  return false;
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await request.formData();
    const fileEntry = formData.get("file");

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided in multipart payload." },
        { status: 400 }
      );
    }

    if (fileEntry.size <= 0) {
      return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
    }

    if (fileEntry.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the 10 MB upload limit." },
        { status: 413 }
      );
    }

    const mapped = ALLOWED_EXT_MAP[fileEntry.type];
    const originalExt = fileEntry.name.split(".").pop()?.toLowerCase() ?? "";
    const resolvedExt = mapped?.ext ?? (VALID_EXTENSIONS.has(originalExt) ? originalExt : "");
    const resolvedMime =
      mapped?.mime ??
      (resolvedExt === "jpg" || resolvedExt === "jpeg"
        ? "image/jpeg"
        : resolvedExt === "svg"
        ? "image/svg+xml"
        : resolvedExt
        ? `image/${resolvedExt}`
        : "");

    if (!resolvedExt || !resolvedMime) {
      return NextResponse.json(
        { error: "Unsupported file format. Upload PNG, JPG, WebP, SVG, GIF, or AVIF." },
        { status: 400 }
      );
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!hasValidImageHeader(buffer, resolvedExt)) {
      return NextResponse.json(
        { error: "File signature does not match the declared image format." },
        { status: 400 }
      );
    }

    const safeBase = sanitizeBaseName(fileEntry.name);
    const shortId = crypto.randomBytes(4).toString("hex");
    const fileName = `${Date.now()}-${safeBase}-${shortId}.${resolvedExt}`;
    const fileSize = formatBytes(buffer.length);

    // Optional AWS S3 media bucket support; defaults to local public/uploads/media/
    const s3Bucket = process.env.MEDIA_S3_BUCKET || process.env.S3_MEDIA_BUCKET;
    if (s3Bucket) {
      const s3Key = `media/${fileName}`;
      await getS3Client().send(
        new PutObjectCommand({
          Bucket: s3Bucket,
          Key: s3Key,
          Body: buffer,
          ContentType: resolvedMime,
          CacheControl: "public, max-age=31536000, immutable",
        })
      );

      const publicBaseUrl = process.env.MEDIA_PUBLIC_BASE_URL?.replace(/\/$/, "");
      const region = getAwsRegion();
      const url = publicBaseUrl
        ? `${publicBaseUrl}/${s3Key}`
        : `https://${s3Bucket}.s3.${region}.amazonaws.com/${s3Key}`;

      return NextResponse.json({
        url,
        fileSize,
        fileName,
        s3Key,
        storage: "s3",
      });
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads", "media");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, fileName), buffer);

    return NextResponse.json({
      url: `/uploads/media/${fileName}`,
      fileSize,
      fileName,
      storage: "local",
    });
  } catch (error) {
    console.error("Failed to upload media file:", error);
    return NextResponse.json({ error: "Failed to process uploaded image." }, { status: 500 });
  }
}
