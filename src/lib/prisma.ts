import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pgPool?: Pool;
};

function normalizeConnectionString(raw: string): {
  connectionString: string;
  requiresSsl: boolean;
} {
  try {
    const url = new URL(raw);
    const sslmode = url.searchParams.get("sslmode");
    const hasRootCert = url.searchParams.has("sslrootcert");
    const requiresSsl =
      Boolean(sslmode && sslmode !== "disable") ||
      process.env.DATABASE_SSL === "true";

    // pg-connection-string treats `sslmode=require` as `verify-full` and overwrites
    // Pool's `ssl` option with `{}`, failing on AWS RDS without an explicit CA bundle.
    if (
      sslmode === "require" &&
      !hasRootCert &&
      !url.searchParams.has("uselibpqcompat")
    ) {
      url.searchParams.set("uselibpqcompat", "true");
    }

    return { connectionString: url.toString(), requiresSsl };
  } catch {
    return {
      connectionString: raw,
      requiresSsl:
        raw.includes("sslmode=require") || process.env.DATABASE_SSL === "true",
    };
  }
}

function createPool(): Pool {
  const rawConnectionString = process.env.DATABASE_URL;
  if (!rawConnectionString) {
    throw new Error("DATABASE_URL environment variable is not set.");
  }

  const { connectionString, requiresSsl } =
    normalizeConnectionString(rawConnectionString);

  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
  const configuredMax = Number(process.env.PG_POOL_MAX);
  const maxConnections =
    Number.isFinite(configuredMax) && configuredMax > 0
      ? configuredMax
      : isBuildPhase
        ? 2
        : 5;

  return new Pool({
    connectionString,
    ssl: requiresSsl ? { rejectUnauthorized: false } : undefined,
    max: maxConnections,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 10000,
    query_timeout: 15000,
    allowExitOnIdle: isBuildPhase,
  });
}

const pool = globalForPrisma.pgPool ?? createPool();
const adapter = new PrismaPg(pool);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.pgPool = pool;
globalForPrisma.prisma = prisma;
