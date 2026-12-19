/**
 * END-TO-END RUNNER — builds and starts a FRESH backend and a production build
 * of the website on dedicated ports (so it never reuses a stale dev server),
 * runs the Playwright suite against them, then shuts everything down.
 *
 *   E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… npm run test:e2e [-- playwright args]
 *
 * Optional but recommended: E2E_NONOWNER_EMAIL / E2E_NONOWNER_PASSWORD, a registered Supabase user who is
 * NOT in public.admins, for the security spec.
 * The admin workflow needs the owner's credentials. Without them this runner
 * stops with an error instead of silently skipping the most important tests
 * (set E2E_ALLOW_SKIP_ADMIN=1 only if you really mean to skip them).
 * Needs backend/.env (see backend/.env.example) and .env.local for Supabase.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const SITE_PORT = 3100;
const API_PORT = 4100;
const site = `http://localhost:${SITE_PORT}`;
const api = `http://localhost:${API_PORT}`;

if (!process.env.E2E_ADMIN_EMAIL || !process.env.E2E_ADMIN_PASSWORD) {
  if (process.env.E2E_ALLOW_SKIP_ADMIN !== "1") {
    console.error("E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD are required: the admin workflow is a critical test.\nSet E2E_ALLOW_SKIP_ADMIN=1 to skip it deliberately.");
    process.exit(2);
  }
  console.warn("WARNING: admin workflow tests will be SKIPPED (E2E_ALLOW_SKIP_ADMIN=1).");
}
if (!existsSync("backend/.env")) {
  console.error("backend/.env is missing. Copy backend/.env.example and fill it in.");
  process.exit(2);
}

// The security spec talks to Supabase directly with the PUBLIC key (the same one the browser gets).
const dotenv = Object.fromEntries(
  (existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "").split("\n").map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].trim()]),
);
process.env.E2E_SUPABASE_URL ??= dotenv.NEXT_PUBLIC_SUPABASE_URL;
process.env.E2E_SUPABASE_KEY ??= dotenv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const children = [];
function stopAll() {
  for (const c of children) if (!c.killed) c.kill("SIGTERM");
}
process.on("SIGINT", () => { stopAll(); process.exit(130); });
process.on("exit", stopAll);

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: "inherit", ...opts });
  if (r.status !== 0) { console.error(`\n${cmd} ${args.join(" ")} failed`); stopAll(); process.exit(r.status ?? 1); }
}
function start(label, cmd, args, env) {
  const c = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, ...env } });
  c.stdout.on("data", (d) => process.env.E2E_VERBOSE && process.stdout.write(`[${label}] ${d}`));
  c.stderr.on("data", (d) => process.stderr.write(`[${label}] ${d}`));
  c.on("exit", (code) => { if (code && !c.killed) { console.error(`[${label}] exited with ${code}`); } });
  children.push(c);
  return c;
}
async function waitFor(url, label) {
  for (let i = 0; i < 90; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  console.error(`${label} did not become ready at ${url}`); stopAll(); process.exit(1);
}

// 1. Backend: build and start on its own port. TRUST_PROXY lets each test use its own visitor address (X-Forwarded-For) so rate limits are isolated per test.
run("npm", ["--prefix", "backend", "run", "build"]);
start("api", "node", ["--env-file=backend/.env", "backend/dist/server.js"], { PORT: String(API_PORT), NODE_ENV: "production", TRUST_PROXY: "true", ALLOWED_ORIGINS: site });
await waitFor(`${api}/health`, "backend");

// 2. Website: production build against that backend (the build prerenders public pages), then start it.
const siteEnv = { BACKEND_API_URL: api, NEXT_PUBLIC_SITE_URL: site, NEXT_DIST_DIR: ".next-e2e" };
run("npx", ["next", "build"], { env: { ...process.env, ...siteEnv } });
start("site", "npx", ["next", "start", "-p", String(SITE_PORT)], siteEnv);
await waitFor(`${site}/`, "website");

// 3. Tests.
const pw = spawnSync("npx", ["playwright", "test", ...process.argv.slice(2)], {
  stdio: "inherit",
  env: { ...process.env, E2E_BASE_URL: site, E2E_API_URL: api, PW_CHANNEL: process.env.PW_CHANNEL ?? "chrome" },
});
stopAll();
process.exit(pw.status ?? 1);
