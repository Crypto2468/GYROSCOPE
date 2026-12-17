/**
 * Create (or reset) a Performance Elite administrator.
 *
 *   npm run admin:create
 *
 * Reads ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD from the environment
 * (.env), or asks for them in the terminal. Passwords are stored hashed
 * (scrypt, via Better Auth); nothing is ever sent to the browser.
 * The first account created is an OWNER; pass --editor for an EDITOR.
 * If the email already exists, its password is replaced.
 */
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { hashPassword } from "better-auth/crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function ask(question: string, hidden = false) {
  const rl = createInterface({ input: stdin, output: stdout, terminal: true });
  if (hidden) {
    // Hide typed characters for passwords.
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
    out._writeToOutput = (s: string) => {
      if (s.includes(question)) out.output.write(s);
      else out.output.write("*");
    };
  }
  const answer = await rl.question(question);
  rl.close();
  if (hidden) stdout.write("\n");
  return answer.trim();
}

async function main() {
  const name = process.env.ADMIN_NAME || (await ask("Name: "));
  const email = (process.env.ADMIN_EMAIL || (await ask("Email: "))).toLowerCase();
  const password = process.env.ADMIN_PASSWORD || (await ask("Password (min 10 characters): ", true));

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("That email address is not valid.");
  if (password.length < 10) throw new Error("Password must be at least 10 characters.");

  const hash = await hashPassword(password);
  const existing = await db.user.findUnique({ where: { email } });

  if (existing) {
    await db.account.updateMany({
      where: { userId: existing.id, providerId: "credential" },
      data: { password: hash },
    });
    await db.session.deleteMany({ where: { userId: existing.id } });
    console.log(`Password updated for ${email}. Existing sessions were signed out.`);
    return;
  }

  const ownerCount = await db.user.count({ where: { role: "OWNER" } });
  const role = process.argv.includes("--editor") && ownerCount > 0 ? "EDITOR" : ownerCount === 0 ? "OWNER" : "EDITOR";
  const id = randomUUID();

  await db.user.create({
    data: {
      id,
      name: name || "Administrator",
      email,
      emailVerified: true,
      role,
      accounts: {
        create: { id: randomUUID(), accountId: id, providerId: "credential", password: hash },
      },
    },
  });
  console.log(`Created ${role.toLowerCase()} account for ${email}. Sign in at /admin/login`);
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
