import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { changePasswordSchema } from "@/server/validation/schemas";
import { attachSessionCookie, getAdminSession, signAdminToken } from "@/server/auth/session";
import { recordAuditLog } from "@/server/services/audit";
import { clientIp, consumeRateLimit } from "@/server/auth/rateLimit";

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const limit = consumeRateLimit(`change-pw:${session.sub}:${clientIp(request)}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid password payload." },
        { status: 400 }
      );
    }
    const { currentPassword, newPassword } = parsed.data;

    const user = await prisma.adminUser.findUnique({ where: { id: session.sub } });
    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }
    if (await bcrypt.compare(newPassword, user.passwordHash)) {
      return NextResponse.json(
        { error: "Choose a new password that is different from the current one." },
        { status: 400 }
      );
    }

    const passwordChangedAt = new Date(Math.floor(Date.now() / 1000) * 1000);
    await prisma.$transaction([
      prisma.adminUser.update({
        where: { id: user.id },
        data: {
          passwordHash: await bcrypt.hash(newPassword, 12),
          passwordChangedAt,
          mustChangePassword: false,
          failedLoginCount: 0,
          lockedUntil: null,
        },
      }),
      prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
    ]);

    await recordAuditLog({
      operatorEmail: user.email,
      operatorRole: user.role,
      actionType: "SECURITY_EVENT",
      entityType: "Security",
      targetEntity: "Operator Credentials",
      changeSummary: user.mustChangePassword
        ? "Operator replaced the temporary password on first sign-in"
        : "Operator changed their password",
      status: "success",
      request,
    }).catch(() => {});

    const { token, maxAge } = await signAdminToken({
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });

    const response = NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
    });
    return attachSessionCookie(response, token, maxAge);
  } catch {
    return NextResponse.json({ error: "Unable to change password." }, { status: 500 });
  }
}
