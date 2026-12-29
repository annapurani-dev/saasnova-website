import { NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/session";
import {
  getRagKnowledgeState,
  syncWebsiteKnowledgeToS3,
  uploadCompanyDocToS3,
} from "@/server/services/knowledgeSync";
import { extractOfficeDocumentText } from "@/server/services/officeDocumentParser";
import { knowledgeUploadSchema } from "@/server/validation/schemas";
import { recordAuditLog } from "@/server/services/audit";

const MAX_OFFICE_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_TEXT_EXTS = new Set(["md", "txt", "csv", "json", "html", "yml", "yaml"]);
const ALLOWED_OFFICE_EXTS = new Set(["doc", "docx", "ppt", "pptx"]);

function titleFromFilename(name: string): string {
  return name
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const state = await getRagKnowledgeState();
    return NextResponse.json({ ok: true, rag: state });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load RAG state.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const contentTypeHeader = request.headers.get("content-type") || "";

    if (contentTypeHeader.includes("multipart/form-data")) {
      const formData = await request.formData();
      const fileEntry = formData.get("file");
      if (!(fileEntry instanceof File)) {
        return NextResponse.json({ error: "Document file is required." }, { status: 400 });
      }
      if (fileEntry.size > MAX_OFFICE_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: "Document file must be 10 MB or smaller." },
          { status: 400 }
        );
      }

      const rawName = fileEntry.name || "document.md";
      const ext = rawName.split(".").pop()?.toLowerCase() ?? "";
      if (!ALLOWED_TEXT_EXTS.has(ext) && !ALLOWED_OFFICE_EXTS.has(ext)) {
        return NextResponse.json(
          {
            error:
              "Unsupported file format. Upload .md, .txt, .csv, .json, Word (.doc, .docx), or PowerPoint (.ppt, .pptx).",
          },
          { status: 400 }
        );
      }

      const rawTitle = String(formData.get("title") || "").trim();
      const title = rawTitle || titleFromFilename(rawName) || "Company Document";
      const buffer = Buffer.from(await fileEntry.arrayBuffer());

      let uploadFilename = String(formData.get("filename") || "").trim() || rawName;
      let uploadContent: string | Buffer = buffer;
      let previewText = "";
      let uploadMime = fileEntry.type || "text/markdown; charset=utf-8";

      if (ALLOWED_TEXT_EXTS.has(ext)) {
        const text = buffer.toString("utf8").trim();
        if (!text) {
          return NextResponse.json({ error: "The selected file is empty." }, { status: 400 });
        }
        uploadContent = text;
        previewText = text;
        uploadMime = ext === "md" ? "text/markdown; charset=utf-8" : fileEntry.type || "text/plain; charset=utf-8";
      } else if (ext === "docx" || ext === "doc") {
        // Bedrock KB natively parses Word (.doc / .docx); store extracted text locally for preview.
        const extracted = extractOfficeDocumentText(rawName, buffer);
        previewText = extracted.text || `Word document uploaded (${rawName}).`;
        uploadMime =
          ext === "docx"
            ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            : "application/msword";
      } else {
        // Bedrock KB text ingestion does not parse .ppt/.pptx directly, so store extracted Markdown slides.
        const extracted = extractOfficeDocumentText(rawName, buffer);
        if (!extracted.text) {
          return NextResponse.json(
            {
              error:
                "Could not extract readable slide text from this presentation (it may be image-only or password-protected). Export slides as .pptx with text or .md.",
            },
            { status: 400 }
          );
        }
        const markdown = `# ${title}\n\n_Source presentation: ${rawName}_\n\n${extracted.text}`;
        const baseName = uploadFilename.replace(/\.[^/.]+$/, "");
        uploadFilename = `${baseName || "presentation"}.md`;
        uploadContent = markdown;
        previewText = markdown;
        uploadMime = "text/markdown; charset=utf-8";
      }

      const doc = await uploadCompanyDocToS3({
        title,
        filename: uploadFilename,
        content: uploadContent,
        previewText,
        contentType: uploadMime,
        uploadedBy: auth.session.email,
      });

      await recordAuditLog({
        operatorEmail: auth.session.email,
        operatorRole: auth.session.role,
        actionType: "ASSET_UPLOAD",
        entityType: "System",
        targetEntity: doc.s3Key,
        changeSummary: `Uploaded knowledge doc "${doc.title}" (${ext.toUpperCase()}) for Bedrock KB`,
        request,
        status: "success",
      });

      const state = await getRagKnowledgeState();
      return NextResponse.json({ ok: true, document: doc, rag: state }, { status: 201 });
    }

    const body = await request.json().catch(() => ({}));
    const action = String(body.action || "reindex");

    if (action === "upload") {
      const parsed = knowledgeUploadSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid upload." },
          { status: 400 }
        );
      }

      const doc = await uploadCompanyDocToS3({
        ...parsed.data,
        uploadedBy: auth.session.email,
      });

      await recordAuditLog({
        operatorEmail: auth.session.email,
        operatorRole: auth.session.role,
        actionType: "ASSET_UPLOAD",
        entityType: "System",
        targetEntity: doc.s3Key,
        changeSummary: `Uploaded knowledge doc "${doc.title}" for Bedrock KB`,
        request,
        status: "success",
      });

      const state = await getRagKnowledgeState();
      return NextResponse.json({ ok: true, document: doc, rag: state }, { status: 201 });
    }

    const result = await syncWebsiteKnowledgeToS3(auth.session.email);
    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "SETTINGS_CHANGE",
      entityType: "System",
      targetEntity: "RAG Knowledge Base",
      changeSummary: `Triggered website knowledge reindex (${result.fileCount} files)`,
      request,
      status: "success",
    });

    const state = await getRagKnowledgeState();
    return NextResponse.json({ ok: true, fileCount: result.fileCount, rag: state });
  } catch (error) {
    const message = error instanceof Error ? error.message : "RAG operation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
