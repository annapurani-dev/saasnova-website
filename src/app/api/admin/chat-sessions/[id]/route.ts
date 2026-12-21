import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/server/auth/session";
import { recordAuditLog } from "@/server/services/audit";

const TRIAGE_CONFIG_KEY = "chat_session_triage";

const sessionUpdateSchema = z.object({
  reviewStatus: z.enum(["new", "reviewed", "follow_up", "archived"]).optional(),
  reviewNotes: z.string().max(4000).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const sessionRow = await prisma.chatSession.findUnique({ where: { id } });
    if (!sessionRow) {
      return NextResponse.json({ error: "Chat session not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = sessionUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid chat session update payload." },
        { status: 400 }
      );
    }

    const existingConfig = await prisma.globalConfig.findUnique({
      where: { key: TRIAGE_CONFIG_KEY },
    });

    const currentMap =
      existingConfig?.configData && typeof existingConfig.configData === "object"
        ? {
            ...(existingConfig.configData as Record<
              string,
              { status?: string; notes?: string }
            >),
          }
        : {};

    const prevEntry = currentMap[id] || {};
    const nextEntry = {
      status: parsed.data.reviewStatus ?? prevEntry.status ?? "new",
      notes:
        parsed.data.reviewNotes !== undefined
          ? parsed.data.reviewNotes
          : prevEntry.notes ?? "",
    };
    currentMap[id] = nextEntry;

    await prisma.globalConfig.upsert({
      where: { key: TRIAGE_CONFIG_KEY },
      create: {
        key: TRIAGE_CONFIG_KEY,
        configData: currentMap as Prisma.InputJsonValue,
        updatedBy: auth.session.email,
      },
      update: {
        configData: currentMap as Prisma.InputJsonValue,
        updatedBy: auth.session.email,
      },
    });

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "LEAD_STATUS",
      entityType: "Lead Management",
      targetEntity: `Spark Session ${sessionRow.sessionId}`,
      changeSummary: parsed.data.reviewStatus
        ? `Marked chat session ${sessionRow.sessionId} as '${nextEntry.status}'`
        : `Updated reviewer notes for chat session ${sessionRow.sessionId}`,
      request,
    }).catch(() => {});

    return NextResponse.json({
      ok: true,
      id,
      reviewStatus: nextEntry.status,
      reviewNotes: nextEntry.notes,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to update chat session." },
      { status: 500 }
    );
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
    const existing = await prisma.chatSession.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Chat session not found." }, { status: 404 });
    }

    await prisma.chatSession.delete({ where: { id } });

    const existingConfig = await prisma.globalConfig.findUnique({
      where: { key: TRIAGE_CONFIG_KEY },
    });
    if (existingConfig?.configData && typeof existingConfig.configData === "object") {
      const nextMap = {
        ...(existingConfig.configData as Record<string, unknown>),
      };
      delete nextMap[id];
      await prisma.globalConfig.update({
        where: { key: TRIAGE_CONFIG_KEY },
        data: { configData: nextMap as Prisma.InputJsonValue },
      });
    }

    await recordAuditLog({
      operatorEmail: auth.session.email,
      operatorRole: auth.session.role,
      actionType: "LEAD_STATUS",
      entityType: "Lead Management",
      targetEntity: `Spark Session ${existing.sessionId}`,
      changeSummary: `Deleted chat session ${existing.sessionId}`,
      request,
    }).catch(() => {});

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete chat session." },
      { status: 500 }
    );
  }
}
