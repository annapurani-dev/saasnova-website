/**
 * Admin account management. Accounts live only in the admin_users table.
 *
 *   node --env-file=.env --import tsx scripts/manage-admins.ts sync
 *     Keeps exactly the accounts in ADMINS below, deletes every other admin,
 *     and sets a new random password for each kept account.
 *
 *   node --env-file=.env --import tsx scripts/manage-admins.ts reset <email>
 *     Sets a new random password for one account.
 *
 *   node --env-file=.env --import tsx scripts/manage-admins.ts ensure '<password>'
 *     Creates any account in ADMINS that does not exist yet with this temporary
 *     password (changed on first sign-in). Existing accounts keep their password;
 *     only their name and role are updated to match ADMINS.
 *
 *   node --env-file=.env --import tsx scripts/manage-admins.ts set-default '<password>'
 *     Gives every admin the same temporary password. Each person must choose
 *     their own password the first time they sign in.
 *
 * New passwords are written to a private file (mode 600) in your home folder,
 * never printed. Store them in a password manager and delete the file.
 */
import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const ADMINS = [
  { email: "jen@saasnova.ai", fullName: "Jen Dawson", role: "superadmin" as const },
  {
    email: (process.env.KRISHNA_ADMIN_EMAIL || "krishna@saasnova.ai").toLowerCase(),
    fullName: "Krishna",
    role: "superadmin" as const,
  },
  {
    email: (process.env.DEV_ADMIN_EMAIL || "dev@saasnova.ai").toLowerCase(),
    fullName: "SaaSNova Dev",
    role: "superadmin" as const,
  },
];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

function generatePassword(): string {
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const digits = "23456789";
  const symbols = "!@#$%^&*-_=+";
  const all = lower + upper + digits + symbols;
  const pick = (set: string) => set[crypto.randomInt(set.length)];
  const chars = [pick(lower), pick(upper), pick(digits), pick(symbols)];
  while (chars.length < 20) chars.push(pick(all));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }
  return chars.join("");
}

async function setPassword(email: string, fullName: string, role: "superadmin" | "editor" | "viewer") {
  const password = generatePassword();
  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();
  await prisma.adminUser.upsert({
    where: { email },
    update: {
      fullName,
      role,
      passwordHash,
      isActive: true,
      passwordChangedAt: now,
      mustChangePassword: false,
      failedLoginCount: 0,
      lockedUntil: null,
    },
    create: { email, fullName, role, passwordHash, passwordChangedAt: now },
  });
  await prisma.passwordResetToken.deleteMany({ where: { user: { email } } });
  return password;
}

function writeCredentials(lines: string[]): string {
  const file = path.join(
    os.homedir(),
    `saasnova-admin-credentials-${new Date().toISOString().slice(0, 10)}.txt`
  );
  fs.writeFileSync(
    file,
    [
      "SaaSNova admin credentials. Save these in a password manager, then delete this file.",
      "",
      ...lines,
      "",
    ].join("\n"),
    { mode: 0o600 }
  );
  fs.chmodSync(file, 0o600);
  return file;
}

async function sync() {
  const keep = ADMINS.map((a) => a.email);
  const removed = await prisma.adminUser.deleteMany({ where: { email: { notIn: keep } } });
  console.log(`Removed ${removed.count} other admin account(s).`);

  const lines: string[] = [];
  for (const admin of ADMINS) {
    const password = await setPassword(admin.email, admin.fullName, admin.role);
    lines.push(`${admin.fullName} (${admin.role})`, `  Email:    ${admin.email}`, `  Password: ${password}`, "");
    console.log(`Set new password for ${admin.email} (${admin.role}).`);
  }
  console.log(`Credentials written to ${writeCredentials(lines)}`);
}

async function reset(email: string) {
  const user = await prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) throw new Error(`No admin account for ${email}`);
  const password = await setPassword(user.email, user.fullName, user.role);
  console.log(`Set new password for ${user.email}.`);
  console.log(
    `Credentials written to ${writeCredentials([`${user.fullName}`, `  Email:    ${user.email}`, `  Password: ${password}`])}`
  );
}

function assertTemporaryPassword(password: string) {
  if (
    password.length < 12 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password)
  ) {
    throw new Error("Temporary password needs 12+ characters with upper and lower case letters and a number.");
  }
}

async function ensure(password: string) {
  assertTemporaryPassword(password);
  const passwordHash = await bcrypt.hash(password, 12);
  for (const admin of ADMINS) {
    const existing = await prisma.adminUser.findUnique({ where: { email: admin.email } });
    if (existing) {
      if (existing.role !== admin.role || existing.fullName !== admin.fullName) {
        await prisma.adminUser.update({
          where: { email: admin.email },
          data: { role: admin.role, fullName: admin.fullName },
        });
        console.log(`Updated ${admin.email} to ${admin.role}; password unchanged.`);
      } else {
        console.log(`Exists, left unchanged: ${admin.email}`);
      }
      continue;
    }
    await prisma.adminUser.create({
      data: {
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role,
        passwordHash,
        passwordChangedAt: new Date(),
        mustChangePassword: true,
      },
    });
    console.log(`Created ${admin.email} (${admin.role}); must choose a new password on first sign-in.`);
  }
}

async function setDefault(password: string) {
  assertTemporaryPassword(password);
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await prisma.adminUser.updateMany({
    data: {
      passwordHash,
      mustChangePassword: true,
      passwordChangedAt: new Date(),
      failedLoginCount: 0,
      lockedUntil: null,
      isActive: true,
    },
  });
  await prisma.passwordResetToken.deleteMany({});
  const admins = await prisma.adminUser.findMany({ select: { email: true } });
  console.log(`Temporary password set for ${result.count} admin(s): ${admins.map((a) => a.email).join(", ")}`);
  console.log("Each must choose a new password on first sign-in.");
}

async function main() {
  const [command, arg] = process.argv.slice(2);
  if (command === "sync") return sync();
  if (command === "reset" && arg) return reset(arg);
  if (command === "ensure" && arg) return ensure(arg);
  if (command === "set-default" && arg) return setDefault(arg);
  console.log("Usage: manage-admins.ts sync | reset <email> | ensure <password> | set-default <password>");
  process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
