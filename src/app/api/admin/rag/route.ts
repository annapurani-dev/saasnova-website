import { NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/session";
import {
  getRagKnowledgeState,
  syncWebsiteKnowledgeToS3,
  uploadCompanyDocToS3,
} from "@/server/services/knowledgeSync";
import { knowledgeUploadSchema } from "@/server/validation/schemas";
import { recordAuditLog } from "@/server/services/audit";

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
