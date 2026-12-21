import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resetPasswordSchema } from "@/server/validation/schemas";
import { recordAuditLog } from "@/server/services/audit";
import { clientIp, consumeRateLimit } from "@/server/auth/rateLimit";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid reset payload." },
        { status: 400 }
      );
    }

    const ipLimit = consumeRateLimit(`reset-ip:${clientIp(request)}`, 10, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429 }
      );
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(parsed.data.token.trim().toUpperCase())
      .digest("hex");

    const tokenRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !tokenRecord ||
      tokenRecord.usedAt !== null ||
      tokenRecord.expiresAt < new Date()
    ) {
      return NextResponse.json(
        { error: "Reset code is invalid or has expired." },
        { status: 400 }
      );
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 12);

    await prisma.$transaction([
      prisma.adminUser.update({
        where: { id: tokenRecord.userId },
        data: {
          passwordHash: newHash,
          passwordChangedAt: new Date(),
          failedLoginCount: 0,
          lockedUntil: null,
          mustChangePassword: false,
        },
      }),
      prisma.passwordResetToken.update({
        where: { id: tokenRecord.id },
        data: { usedAt: new Date() },
      }),
      prisma.passwordResetToken.deleteMany({
        where: { userId: tokenRecord.userId, usedAt: null, id: { not: tokenRecord.id } },
      }),
    ]);

    await recordAuditLog({
      operatorEmail: tokenRecord.user.email,
      operatorRole: tokenRecord.user.role,
      actionType: "SECURITY_EVENT",
      entityType: "Security",
      targetEntity: "Operator Credentials",
      changeSummary: "Operator password successfully rotated via reset token",
      status: "success",
      request,
    }).catch(() => {});

    return NextResponse.json({
      ok: true,
      message: "Password updated successfully. You can now sign in.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to reset password." },
      { status: 500 }
    );
  }
}
