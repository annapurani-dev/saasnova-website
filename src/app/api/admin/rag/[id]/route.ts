import { NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/session";
import { recordAuditLog } from "@/server/services/audit";
import {
  deleteKnowledgeDocument,
  getKnowledgeDocumentDetail,
  getRagKnowledgeState,
} from "@/server/services/knowledgeSync";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const document = await getKnowledgeDocumentDetail(id);
    if (!document) {
      return NextResponse.json(
        { error: "Knowledge document not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, document });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load document.";
    return NextResponse.json({ error: message }, { status: 500 });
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
    const deleted = await deleteKnowledgeDocument(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Knowledge document not found." },
        { status: 404 }
      );
    }

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "ASSET_UPLOAD",
      entityType: "System",
      targetEntity: deleted.title,
      changeSummary: `Removed knowledge asset "${deleted.title}" (${deleted.s3Key})`,
      request,
    }).catch(() => {});

    const rag = await getRagKnowledgeState();
    return NextResponse.json({ ok: true, rag });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to delete document.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
