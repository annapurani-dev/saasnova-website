import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/server/validation/schemas";
import { attachSessionCookie, signAdminToken } from "@/server/auth/session";
import { recordAuditLog } from "@/server/services/audit";
import { clientIp, consumeRateLimit } from "@/server/auth/rateLimit";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;
const DUMMY_HASH = bcrypt.hashSync("saasnova-timing-equalizer", 12);

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials payload." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const { password, rememberMe } = parsed.data;

    const ipLimit = consumeRateLimit(`login-ip:${clientIp(request)}`, 20, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: "Too many sign-in attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSeconds) } }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      await bcrypt.compare(password, DUMMY_HASH);
      await recordAuditLog({
        operatorEmail: email,
        operatorRole: "Unknown",
        actionType: "AUTH_LOGIN",
        entityType: "Authentication",
        targetEntity: "Admin Console Gateway",
        changeSummary: "Failed login attempt for unrecognized or inactive operator account",
        status: "failed",
        request,
      }).catch(() => {});

      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      await recordAuditLog({
        operatorEmail: user.email,
        operatorRole: user.role,
        actionType: "AUTH_LOGIN",
        entityType: "Authentication",
        targetEntity: "Admin Console Gateway",
        changeSummary: "Sign-in blocked while account is temporarily locked",
        status: "warning",
        request,
      }).catch(() => {});

      return NextResponse.json(
        { error: "This account is temporarily locked after too many failed attempts. Try again in 15 minutes or reset your password." },
        { status: 423 }
      );
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      const failedLoginCount = user.failedLoginCount + 1;
      const shouldLock = failedLoginCount >= MAX_FAILED_ATTEMPTS;
      await prisma.adminUser.update({
        where: { id: user.id },
        data: shouldLock
          ? { failedLoginCount: 0, lockedUntil: new Date(Date.now() + LOCKOUT_MS) }
          : { failedLoginCount },
      });

      await recordAuditLog({
        operatorEmail: user.email,
        operatorRole: user.role,
        actionType: "AUTH_LOGIN",
        entityType: "Authentication",
        targetEntity: "Admin Console Gateway",
        changeSummary: shouldLock
          ? "Account locked for 15 minutes after repeated invalid passwords"
          : "Failed login attempt due to invalid password",
        status: "warning",
        request,
      }).catch(() => {});

      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), failedLoginCount: 0, lockedUntil: null },
    });

    const { token, maxAge } = await signAdminToken(
      {
        sub: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      rememberMe
    );

    await recordAuditLog({
      operatorEmail: user.email,
      operatorRole: user.role,
      actionType: "AUTH_LOGIN",
      entityType: "Authentication",
      targetEntity: "Admin Console Gateway",
      changeSummary: rememberMe
        ? "Operator session authenticated with 7-day persistent cookie"
        : "Operator session authenticated with 24-hour cookie",
      status: "success",
      request,
    }).catch(() => {});

    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      mustChangePassword: user.mustChangePassword,
    });

    return attachSessionCookie(response, token, maxAge);
  } catch {
    return NextResponse.json(
      { error: "Unable to authenticate right now." },
      { status: 500 }
    );
  }
}
