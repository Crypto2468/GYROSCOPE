/**
 * SECURITY — what a signed-out visitor, a signed-in NON-owner and the public
 * Supabase key can and can't do. Needs:
 *   E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD        the owner (to create a draft for the checks)
 *   E2E_NONOWNER_EMAIL / E2E_NONOWNER_PASSWORD  a registered Supabase user who is NOT in public.admins
 *   E2E_SUPABASE_URL / E2E_SUPABASE_KEY         set by `npm run test:e2e` from .env.local
 * The draft it creates is deleted at the end.
 */
import { test, expect } from "./fixtures";

const api = process.env.E2E_API_URL ?? "http://localhost:4000";
const supaUrl = process.env.E2E_SUPABASE_URL!;
const supaKey = process.env.E2E_SUPABASE_KEY!;
const owner = { email: process.env.E2E_ADMIN_EMAIL!, password: process.env.E2E_ADMIN_PASSWORD! };
const stranger = { email: process.env.E2E_NONOWNER_EMAIL!, password: process.env.E2E_NONOWNER_PASSWORD! };

test.skip(!supaUrl || !supaKey || !owner.email || !stranger.email, "Needs owner + non-owner credentials and the Supabase URL/key (see file header).");

async function token(c: { email: string; password: string }) {
  const res = await fetch(`${supaUrl}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: supaKey, "Content-Type": "application/json" },
    body: JSON.stringify(c),
  });
  expect(res.status, "sign-in to Supabase").toBe(200);
  return (await res.json()).access_token as string;
}
/** Either refused outright, or allowed but row-level security returns no rows. */
async function expectNoRows(res: Response, what: string) {
  if (res.status >= 401) return;
  expect(res.status, what).toBe(200);
  expect(await res.json(), what).toEqual([]);
}
const rest = (path: string, init: RequestInit & { bearer?: string } = {}) =>
  fetch(`${supaUrl}/rest/v1/${path}`, { ...init, headers: { apikey: supaKey, Authorization: `Bearer ${init.bearer ?? supaKey}`, "Content-Type": "application/json", ...init.headers } });

test("a valid Supabase user who is not the owner cannot sign in to the admin area", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill(stranger.email);
  await page.getByLabel("Password", { exact: true }).fill(stranger.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByTestId("login-error")).toContainText("not authorised");
  await expect(page).toHaveURL(/\/admin\/login/);
  // No session was left behind.
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("the backend refuses a non-owner's token on every admin endpoint", async () => {
  const t = await token(stranger);
  const h = { Authorization: `Bearer ${t}`, "Content-Type": "application/json" };
  const id = "00000000-0000-0000-0000-000000000000";
  for (const [method, path] of [["GET", "/api/admin/me"], ["GET", "/api/admin/posts"], ["POST", "/api/admin/posts"], ["GET", `/api/admin/posts/${id}`], ["PUT", `/api/admin/posts/${id}`], ["DELETE", `/api/admin/posts/${id}`], ["POST", `/api/admin/posts/${id}/status`], ["GET", `/api/admin/posts/${id}/preview`]]) {
    const res = await fetch(api + path, { method, headers: h, body: method === "GET" || method === "DELETE" ? undefined : "{}" });
    expect(res.status, `${method} ${path}`).toBe(403);
  }
});

test("the database itself refuses writes from the public key and from a non-owner", async () => {
  const t = await token(stranger);
  const row = JSON.stringify({ title: "Not allowed", slug: "not-allowed", excerpt: "A description that is long enough.", author_name: "Nobody" });
  for (const bearer of [undefined, t]) {
    const who = bearer ? "non-owner" : "public key";
    expect((await rest("posts", { method: "POST", bearer, body: row })).status, `${who} insert post`).toBeGreaterThanOrEqual(401);
    const update = await rest("posts?slug=eq.protein-simplified", { method: "PATCH", bearer, body: '{"title":"hacked"}' });
    if (!bearer) expect(update.status, `${who} update`).toBeGreaterThanOrEqual(401); // no UPDATE privilege at all
    else expect([200, 204], `${who} update`).toContain(update.status); // allowed to try, but row-level security matches zero rows (checked below)
    expect((await rest("admins", { method: "POST", bearer, body: JSON.stringify({ user_id: "00000000-0000-0000-0000-000000000000" }) })).status, `${who} add admin`).toBeGreaterThanOrEqual(401);
    await expectNoRows(await rest("admins", { bearer }), `${who} read admins`);
    // Form tables: no direct writes or reads at all (only the backend's restricted role may insert).
    expect((await rest("enquiries", { method: "POST", bearer, body: JSON.stringify({ name: "Spam Spam", email: "spam@example.com", goal: "x" }) })).status, `${who} insert enquiry`).toBeGreaterThanOrEqual(401);
    expect((await rest("subscribers", { method: "POST", bearer, body: JSON.stringify({ email: "spam@example.com" }) })).status, `${who} insert subscriber`).toBeGreaterThanOrEqual(401);
    await expectNoRows(await rest("enquiries", { bearer }), `${who} read enquiries`);
    await expectNoRows(await rest("subscribers", { bearer }), `${who} read subscribers`);
  }
  // The updates above must not have changed anything.
  const check = await (await rest("posts?slug=eq.protein-simplified&select=title")).json();
  expect(check[0].title).toBe("Protein, simplified");
});

test("a draft is invisible to the public API and to direct database reads; only the owner sees it", async () => {
  const t = await token(owner);
  const h = { Authorization: `Bearer ${t}`, "Content-Type": "application/json" };
  const slug = `e2e-test-article-${Date.now()}-sec`;
  const created = await fetch(`${api}/api/admin/posts`, {
    method: "POST",
    headers: h,
    body: JSON.stringify({ title: `Secret draft ${slug}`, slug, excerpt: "A draft that nobody but the owner may see.", content: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Private words." }] }] }, category: "lifestyle", authorName: "Chris", intent: "draft" }),
  });
  expect(created.status).toBe(201);
  const { id } = await created.json();
  try {
    expect((await fetch(`${api}/api/posts/${slug}`)).status).toBe(404);
    expect(await (await fetch(`${api}/api/posts?limit=50`)).text()).not.toContain(slug);
    expect(await (await rest(`posts?slug=eq.${slug}&select=id`)).json()).toEqual([]); // anon, straight to the database
    expect((await (await rest(`posts?slug=eq.${slug}&select=id`, { bearer: await token(stranger) })).json())).toEqual([]); // signed-in non-owner
    expect((await (await rest(`posts?slug=eq.${slug}&select=id`, { bearer: t })).json()).length).toBe(1); // the owner
  } finally {
    expect((await fetch(`${api}/api/admin/posts/${id}`, { method: "DELETE", headers: h })).status).toBe(204);
  }
});

test("public sign-up is disabled", async () => {
  const res = await fetch(`${supaUrl}/auth/v1/signup`, { method: "POST", headers: { apikey: supaKey, "Content-Type": "application/json" }, body: JSON.stringify({ email: `e2e-signup-${Date.now()}@example.com`, password: "Sup3r-secret-pass-1!" }) });
  expect(res.status).toBeGreaterThanOrEqual(400);
  const settings = await (await fetch(`${supaUrl}/auth/v1/settings`, { headers: { apikey: supaKey } })).json();
  expect(settings.disable_signup).toBe(true);
});
