import { prisma } from "@/lib/prisma";
import type { AuditActionType, AuditStatus } from "@/generated/prisma/enums";

export interface RecordAuditInput {
  operatorEmail: string;
  operatorRole: string;
  actionType: AuditActionType;
  entityType: string;
  targetEntity: string;
  changeSummary: string;
  previousValue?: string | null;
  newValue?: string | null;
  status?: AuditStatus;
  request?: Request;
}

export function extractClientMetadata(request?: Request): {
  ipAddress: string;
  userAgent: string;
} {
  if (!request) {
    return { ipAddress: "127.0.0.1", userAgent: "Server Runtime" };
  }

  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const ipAddress = forwarded?.split(",")[0]?.trim() || realIp || "127.0.0.1";
  const userAgent = request.headers.get("user-agent") || "Unknown Client";

  return { ipAddress, userAgent };
}

export async function recordAuditLog(input: RecordAuditInput) {
  const { ipAddress, userAgent } = extractClientMetadata(input.request);

  return prisma.auditLog.create({
    data: {
      operatorEmail: input.operatorEmail,
      operatorRole: input.operatorRole,
      actionType: input.actionType,
      entityType: input.entityType,
      targetEntity: input.targetEntity,
      changeSummary: input.changeSummary,
      previousValue: input.previousValue ?? null,
      newValue: input.newValue ?? null,
      status: input.status ?? "success",
      ipAddress,
      userAgent,
    },
  });
}

export function formatRelativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? "" : "s"} ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Yesterday";
  return `${diffDays} days ago`;
}
