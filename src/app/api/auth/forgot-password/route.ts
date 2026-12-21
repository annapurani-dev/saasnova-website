import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/server/validation/schemas";
import { recordAuditLog } from "@/server/services/audit";
import { sendPasswordResetEmail } from "@/server/services/notifications";
import { clientIp, consumeRateLimit } from "@/server/auth/rateLimit";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateResetCode(): string {
  const bytes = crypto.randomBytes(10);
  let code = "";
  for (const b of bytes) code += CODE_ALPHABET[b % CODE_ALPHABET.length];
  return `SN-${code}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Valid email is required." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    const ipLimit = consumeRateLimit(`forgot-ip:${clientIp(request)}`, 5, 15 * 60 * 1000);
    const emailLimit = consumeRateLimit(`forgot-email:${email}`, 3, 15 * 60 * 1000);
    if (!ipLimit.allowed || !emailLimit.allowed) {
      return NextResponse.json(
        { error: "Too many reset requests. Please try again later." },
        { status: 429 }
      );
    }

    const user = await prisma.adminUser.findUnique({ where: { email } });

    let devResetCode: string | undefined;

    if (user && user.isActive) {
      const rawCode = generateResetCode();
      const tokenHash = crypto.createHash("sha256").update(rawCode).digest("hex");

      await prisma.passwordResetToken.deleteMany({
        where: { userId: user.id, usedAt: null },
      });
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + 1000 * 60 * 30), // 30 minutes
        },
      });

      await recordAuditLog({
        operatorEmail: user.email,
        operatorRole: user.role,
        actionType: "SECURITY_EVENT",
        entityType: "Security",
        targetEntity: "Password Reset Request",
        changeSummary: "Generated time-limited password reset token",
        status: "success",
        request,
      }).catch(() => {});

      const emailed = await sendPasswordResetEmail(user.email, rawCode);
      if (!emailed && process.env.NODE_ENV !== "production") {
        devResetCode = rawCode;
      }
    }

    return NextResponse.json({
      ok: true,
      message: `If an operator account exists for ${email}, a reset code has been issued.`,
      ...(devResetCode ? { devResetCode } : {}),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
