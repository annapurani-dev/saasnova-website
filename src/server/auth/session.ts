import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "saasnova_admin_session";
const DEFAULT_TTL_SECONDS = 60 * 60 * 24; // 1 day
const REMEMBER_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSessionPayload {
  sub: string;
  email: string;
  fullName: string;
  role: "superadmin" | "editor" | "viewer";
  mustChangePassword?: boolean;
}

function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(
  payload: AdminSessionPayload,
  rememberMe = true
): Promise<{ token: string; maxAge: number }> {
  const maxAge = rememberMe ? REMEMBER_TTL_SECONDS : DEFAULT_TTL_SECONDS;
  const token = await new SignJWT({
    email: payload.email,
    fullName: payload.fullName,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${maxAge}s`)
    .sign(getAuthSecret());

  return { token, maxAge };
}

export async function verifyAdminToken(
  token: string
): Promise<(AdminSessionPayload & { issuedAt: number }) | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.email !== "string") {
      return null;
    }
    return {
      issuedAt: typeof payload.iat === "number" ? payload.iat : 0,
      sub: payload.sub,
      email: payload.email,
      fullName: typeof payload.fullName === "string" ? payload.fullName : payload.email,
      role:
        payload.role === "superadmin" || payload.role === "editor" || payload.role === "viewer"
          ? payload.role
          : "editor",
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const decoded = await verifyAdminToken(rawToken);
  if (!decoded) return null;

  // Verify user still exists and is active
  const user = await prisma.adminUser.findUnique({
    where: { id: decoded.sub },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      isActive: true,
      passwordChangedAt: true,
      mustChangePassword: true,
    },
  });

  if (!user || !user.isActive) return null;
  if (
    user.passwordChangedAt &&
    decoded.issuedAt < Math.floor(user.passwordChangedAt.getTime() / 1000)
  ) {
    return null;
  }

  return {
    sub: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    mustChangePassword: user.mustChangePassword,
  };
}

export function attachSessionCookie(
  response: NextResponse,
  token: string,
  maxAge: number
): NextResponse {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  return response;
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function requireAdminSession(): Promise<
  | { session: AdminSessionPayload; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }
  if (session.mustChangePassword) {
    return {
      errorResponse: NextResponse.json(
        { error: "Password change required before using the admin." },
        { status: 403 }
      ),
    };
  }
  return { session };
}
