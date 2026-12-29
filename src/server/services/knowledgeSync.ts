import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import {
  StartIngestionJobCommand,
} from "@aws-sdk/client-bedrock-agent";
import { prisma } from "@/lib/prisma";
import {
  buildWebsiteKnowledgeFiles,
  upsertKnowledgeDocumentMeta,
} from "@/server/services/knowledgeExport";
import {
  getBedrockAgentClient,
  getKnowledgeBucket,
  getS3Client,
} from "@/server/services/awsClients";

async function ensureRagState() {
  return prisma.ragIndexState.upsert({
    where: { id: "default" },
    create: { id: "default" },
    update: {},
  });
}

export async function getRagKnowledgeState() {
  const state = await ensureRagState();
  const docs = await prisma.knowledgeDocument.findMany({
    where: { status: "published" },
    orderBy: [{ source: "desc" }, { updatedAt: "desc" }],
    take: 200,
  });

  const chunks = docs.slice(0, 50).map((doc, index) => ({
    id: doc.id,
    pageUrl: doc.pageUrl || `s3://${doc.s3Key}`,
    pageTitle: doc.title,
    chunkIndex: index + 1,
    snippet: `${doc.source} · ${doc.s3Key} · ${doc.byteSize} bytes`,
    tokenCount: Math.max(1, Math.round(doc.byteSize / 4)),
    lastIndexed: (doc.lastSyncedAt || doc.updatedAt).toISOString(),
  }));

  const vectorDbStatus =
    state.vectorDbStatus === "synced"
      ? "synced"
      : state.vectorDbStatus === "embedding" || state.vectorDbStatus === "crawling"
        ? "indexing"
        : "stale";

  const crawlerStatus =
    state.crawlerStatus === "crawling" || state.crawlerStatus === "embedding"
      ? state.crawlerStatus
      : "idle";

  return {
    totalPages: state.totalPages,
    indexedPages: state.indexedPages,
    totalChunks: state.totalChunks || docs.length,
    vectorDbStatus: vectorDbStatus as "synced" | "indexing" | "stale",
    lastIndexedAt: state.lastIndexedAt
      ? state.lastIndexedAt.toISOString()
      : "Never",
    crawlerStatus: crawlerStatus as "idle" | "crawling" | "embedding",
    chunks,
    totalDocuments: state.totalDocuments || docs.length,
    lastError: state.lastError,
    bedrockKbId: state.bedrockKbId,
    documents: docs.map((d) => ({
      id: d.id,
      title: d.title,
      source: d.source,
      s3Key: d.s3Key,
      pageUrl: d.pageUrl,
      byteSize: d.byteSize,
      contentType: d.contentType,
      lastSyncedAt: (d.lastSyncedAt || d.updatedAt).toISOString(),
      uploadedBy: d.uploadedBy,
    })),
  };
}

async function startBedrockIngestionIfConfigured(): Promise<{
  ingestionJobId: string | null;
  kbId: string | null;
  alreadyRunning?: boolean;
}> {
  const bucket = getKnowledgeBucket();
  const kbId = process.env.BEDROCK_KNOWLEDGE_BASE_ID || null;
  const dataSourceId = process.env.BEDROCK_KB_DATA_SOURCE_ID || null;

  if (!bucket || !kbId || !dataSourceId) {
    return { ingestionJobId: null, kbId };
  }

  await prisma.ragIndexState.update({
    where: { id: "default" },
    data: { crawlerStatus: "embedding" },
  });

  try {
    const bedrock = getBedrockAgentClient();
    const job = await bedrock.send(
      new StartIngestionJobCommand({
        knowledgeBaseId: kbId,
        dataSourceId,
        description: `SaaSNova website sync ${new Date().toISOString()}`,
      })
    );
    return {
      ingestionJobId: job.ingestionJob?.ingestionJobId || null,
      kbId,
    };
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    if (name === "ConflictException") {
      return { ingestionJobId: null, kbId, alreadyRunning: true };
    }
    throw err;
  }
}

export async function syncWebsiteKnowledgeToS3(uploadedBy = "system") {
  await ensureRagState();
  await prisma.ragIndexState.update({
    where: { id: "default" },
    data: {
      crawlerStatus: "crawling",
      vectorDbStatus: "embedding",
      lastError: null,
    },
  });

  try {
    const files = await buildWebsiteKnowledgeFiles();
    const bucket = getKnowledgeBucket();
    const currentKeys = new Set(files.map((f) => f.key));

    if (bucket) {
      const s3 = getS3Client();
      for (const file of files) {
        await s3.send(
          new PutObjectCommand({
            Bucket: bucket,
            Key: file.key,
            Body: file.body,
            ContentType: "text/markdown; charset=utf-8",
            Metadata: {
              ...(file.pageUrl ? { pageurl: file.pageUrl.slice(0, 256) } : {}),
              source: file.source,
            },
          })
        );
        await upsertKnowledgeDocumentMeta(file, uploadedBy);
      }
    } else {
      // Local/dev: persist metadata only so admin UI and local RAG still work
      for (const file of files) {
        await upsertKnowledgeDocumentMeta(file, uploadedBy);
      }
    }

    // Remove website files that are no longer exported so outdated tags leave the index.
    if (bucket && files.length > 0) {
      for (const object of await listKnowledgeBucketObjects("website/")) {
        if (!object.Key || !object.Key.endsWith(".md") || currentKeys.has(object.Key)) continue;
        await getS3Client().send(new DeleteObjectCommand({ Bucket: bucket, Key: object.Key }));
      }
    }
    if (files.length > 0) {
      await prisma.knowledgeDocument.deleteMany({
        where: { source: "website", s3Key: { startsWith: "website/", notIn: [...currentKeys] } },
      });
    }

    const docCount = await prisma.knowledgeDocument.count({
      where: { status: "published" },
    });

    const { ingestionJobId, kbId } = await startBedrockIngestionIfConfigured();

    const pageFiles = Array.from(
      new Set(files.map((f) => f.pageUrl.split(/[?#]/)[0]).filter(Boolean))
    );
    const updated = await prisma.ragIndexState.update({
      where: { id: "default" },
      data: {
        totalPages: pageFiles.length,
        indexedPages: pageFiles.length,
        totalChunks: files.length,
        totalDocuments: docCount,
        vectorDbStatus: "synced",
        crawlerStatus: "idle",
        lastIndexedAt: new Date(),
        bedrockKbId: kbId || undefined,
        ingestionJobId,
        lastError: bucket
          ? null
          : "KB_S3_BUCKET not set — metadata indexed locally only.",
      },
    });

    return { ok: true as const, fileCount: files.length, state: updated };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Reindex failed";
    await prisma.ragIndexState.update({
      where: { id: "default" },
      data: {
        crawlerStatus: "idle",
        vectorDbStatus: "failed",
        lastError: message,
      },
    });
    throw error;
  }
}

export async function uploadCompanyDocToS3(input: {
  title: string;
  filename: string;
  content: string | Buffer;
  previewText?: string;
  contentType?: string;
  uploadedBy?: string;
}) {
  const safeName = input.filename.replace(/[^a-zA-Z0-9._-]/g, "-");
  const key = `company-docs/${Date.now()}-${safeName}`;
  const bucket = getKnowledgeBucket();
  const bodyBuffer = Buffer.isBuffer(input.content)
    ? input.content
    : Buffer.from(input.content, "utf8");

  if (bucket) {
    const s3 = getS3Client();
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: bodyBuffer,
        ContentType: input.contentType || "text/markdown; charset=utf-8",
      })
    );
  }

  const doc = await prisma.knowledgeDocument.create({
    data: {
      title: input.title,
      source: "company_docs",
      s3Key: key,
      contentType: input.contentType || "text/markdown",
      byteSize: bodyBuffer.byteLength,
      status: "published",
      uploadedBy: input.uploadedBy || "admin",
      lastSyncedAt: new Date(),
    },
  });

  // Also store a local text copy (up to 250 KB) so Spark local fallback & Admin preview can inspect anytime
  const localBody =
    input.previewText ??
    (Buffer.isBuffer(input.content) ? "" : input.content);
  if (localBody && Buffer.byteLength(localBody, "utf8") <= 250 * 1024) {
    await prisma.globalConfig.upsert({
      where: { key: `kb_local:${key}` },
      create: {
        key: `kb_local:${key}`,
        configData: { title: input.title, body: localBody },
        updatedBy: input.uploadedBy || "admin",
      },
      update: {
        configData: { title: input.title, body: localBody },
        updatedBy: input.uploadedBy || "admin",
      },
    });
  }

  const totalDocuments = await prisma.knowledgeDocument.count({
    where: { status: "published" },
  });

  let ingestionJobId: string | null = null;
  let kbId: string | null = null;
  let ingestionError: string | null = null;
  try {
    const ingestion = await startBedrockIngestionIfConfigured();
    ingestionJobId = ingestion.ingestionJobId;
    kbId = ingestion.kbId;
  } catch (err) {
    ingestionError =
      err instanceof Error ? err.message : "Failed to start Bedrock ingestion.";
  }

  const hasBedrockKb = Boolean(
    bucket &&
      process.env.BEDROCK_KNOWLEDGE_BASE_ID &&
      process.env.BEDROCK_KB_DATA_SOURCE_ID
  );

  await prisma.ragIndexState.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      totalDocuments,
      totalChunks: totalDocuments,
      bedrockKbId: kbId || undefined,
      ingestionJobId,
      crawlerStatus: "idle",
      vectorDbStatus: ingestionError
        ? "stale"
        : !bucket || hasBedrockKb
          ? "synced"
          : "stale",
      lastError: ingestionError,
      lastIndexedAt: !ingestionError && hasBedrockKb ? new Date() : undefined,
    },
    update: {
      totalDocuments,
      totalChunks: totalDocuments,
      bedrockKbId: kbId || undefined,
      ingestionJobId,
      crawlerStatus: "idle",
      vectorDbStatus: ingestionError
        ? "stale"
        : !bucket || hasBedrockKb
          ? "synced"
          : "stale",
      lastError: ingestionError,
      ...( !ingestionError && hasBedrockKb ? { lastIndexedAt: new Date() } : {} ),
    },
  });

  return doc;
}

export async function getKnowledgeDocumentDetail(id: string) {
  const doc = await prisma.knowledgeDocument.findUnique({ where: { id } });
  if (!doc) return null;

  let content = "";
  const local = await prisma.globalConfig.findUnique({
    where: { key: `kb_local:${doc.s3Key}` },
  });
  if (local?.configData && typeof local.configData === "object") {
    content = String((local.configData as { body?: unknown }).body || "");
  }

  if (!content) {
    const bucket = getKnowledgeBucket();
    if (bucket) {
      try {
        const res = await getS3Client().send(
          new GetObjectCommand({ Bucket: bucket, Key: doc.s3Key })
        );
        if (res.Body) {
          content = await res.Body.transformToString("utf-8");
        }
      } catch {}
    }
  }

  if (!content && doc.source === "website") {
    const generated = await buildWebsiteKnowledgeFiles();
    const matched = generated.find((f) => f.key === doc.s3Key);
    if (matched) content = matched.body;
  }

  return {
    id: doc.id,
    title: doc.title,
    source: doc.source,
    s3Key: doc.s3Key,
    pageUrl: doc.pageUrl,
    byteSize: doc.byteSize,
    contentType: doc.contentType,
    uploadedBy: doc.uploadedBy,
    lastSyncedAt: (doc.lastSyncedAt || doc.updatedAt).toISOString(),
    content,
  };
}

export async function deleteKnowledgeDocument(id: string) {
  const doc = await prisma.knowledgeDocument.findUnique({ where: { id } });
  if (!doc) return null;

  const bucket = getKnowledgeBucket();
  if (bucket) {
    try {
      await getS3Client().send(
        new DeleteObjectCommand({ Bucket: bucket, Key: doc.s3Key })
      );
    } catch {}
  }

  await prisma.globalConfig
    .deleteMany({ where: { key: `kb_local:${doc.s3Key}` } })
    .catch(() => {});

  await prisma.knowledgeDocument.delete({ where: { id } });

  const totalDocuments = await prisma.knowledgeDocument.count({
    where: { status: "published" },
  });

  let ingestionJobId: string | null = null;
  let ingestionError: string | null = null;
  try {
    const ingestion = await startBedrockIngestionIfConfigured();
    ingestionJobId = ingestion.ingestionJobId;
  } catch (err) {
    ingestionError =
      err instanceof Error ? err.message : "Failed to re-sync after delete.";
  }

  await prisma.ragIndexState
    .update({
      where: { id: "default" },
      data: {
        totalDocuments,
        totalChunks: totalDocuments,
        crawlerStatus: "idle",
        ingestionJobId,
        lastError: ingestionError,
        vectorDbStatus: ingestionError
          ? "stale"
          : bucket && !process.env.BEDROCK_KNOWLEDGE_BASE_ID
            ? "stale"
            : "synced",
      },
    })
    .catch(() => {});

  return doc;
}

export async function listKnowledgeBucketObjects(prefix = "website/") {
  const bucket = getKnowledgeBucket();
  if (!bucket) return [];
  const s3 = getS3Client();
  const objects = [];
  let token: string | undefined;
  do {
    const res = await s3.send(
      new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token })
    );
    objects.push(...(res.Contents || []));
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);
  return objects;
}
