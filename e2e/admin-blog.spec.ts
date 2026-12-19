import { test, expect, type Page, type BrowserContext } from "@playwright/test";

/**
 * Full admin → public blog workflow against the real backend and Supabase:
 * sign in, write a post, save as draft (not public), preview, publish (public),
 * edit, unpublish, delete, sign out. Also checks unauthorised access is refused.
 * Needs E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD (the Supabase owner account) and
 * the backend (E2E_API_URL, default http://localhost:4000) and website running.
 */
const email = process.env.E2E_ADMIN_EMAIL!;
const password = process.env.E2E_ADMIN_PASSWORD!;
const api = process.env.E2E_API_URL ?? "http://localhost:4000";
const stamp = Date.now();
const title = `E2E test article ${stamp}`;
const slug = `e2e-test-article-${stamp}`;
const editedTitle = `E2E edited article ${stamp}`;

const body =
  "Consistency beats intensity when you are building a training habit that lasts. " +
  "Pick three sessions a week you can keep even on your busiest days, and protect them like meetings. " +
  "Track your lifts, sleep and steps so your coach can adjust the plan with real data rather than guesswork.";

/** Deletes this run's test post through the owner API if it is still there (no-op when the test already deleted it). */
async function removeTestPost(s: string) {
  const url = process.env.E2E_SUPABASE_URL, key = process.env.E2E_SUPABASE_KEY;
  if (!url || !key || !email || !password) return;
  const login = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
  if (!login.ok) return;
  const headers = { Authorization: `Bearer ${(await login.json()).access_token}` };
  const list = await (await fetch(`${api}/api/admin/posts?limit=100`, { headers })).json();
  for (const row of list.posts ?? list) if (row.slug === s) await fetch(`${api}/api/admin/posts/${row.id}`, { method: "DELETE", headers });
}

async function expectNotPublic(ctx: BrowserContext, s: string, ...titles: string[]) {
  const res = await ctx.request.get(`/journal/${s}`);
  const html = await res.text();
  for (const t of titles) expect(html).not.toContain(t);
  expect(html).toContain("not found");
  expect([200, 404]).toContain(res.status());
  // The API agrees: the public endpoint has no such article.
  expect((await ctx.request.get(`${api}/api/posts/${s}`)).status()).toBe(404);
}

// The router can keep a previously visited page mounted but hidden, so always target the visible control.
const vis = (page: Page, testid: string) => page.locator(`[data-testid="${testid}"]:visible`);

async function toast(page: Page, text: string | RegExp) {
  await expect(page.getByTestId("toast").filter({ hasText: text }).first()).toBeVisible();
}

test.describe.serial("Admin blog workflow", () => {
  let page: Page;
  let anon: BrowserContext; // a separate, signed-out visitor
  test.beforeAll(async ({ browser }) => {
    test.skip(!email || !password, "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run this test.");
    page = await (await browser.newContext()).newPage();
    anon = await browser.newContext();
  });
  test.afterAll(async () => {
    await page?.context().close();
    await anon?.close();
    await removeTestPost(slug); // safety net: a failed run must never strand a published test post
  });

  test("1. signed-out visitors and bad tokens are refused", async () => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin/posts/new");
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fposts%2Fnew/);
    // The backend refuses admin calls with no token, and with a forged one.
    expect((await page.request.get(`${api}/api/admin/posts`)).status()).toBe(401);
    expect((await page.request.get(`${api}/api/admin/posts`, { headers: { Authorization: "Bearer not-a-real-token" } })).status()).toBe(401);
    expect((await page.request.post(`${api}/api/admin/posts`, { data: {} })).status()).toBe(401);
  });

  test("2. the footer links to the admin login; wrong password is rejected; the owner signs in", async () => {
    await page.goto("/");
    await page.getByRole("link", { name: "Admin login" }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill("definitely-wrong-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByTestId("login-error")).toContainText("incorrect");
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "Blog posts" })).toBeVisible();
  });

  test("3. the session persists across reloads", async () => {
    await page.reload();
    await expect(page.getByRole("heading", { name: "Blog posts" })).toBeVisible();
    await page.goto("/admin/login");
    await expect(page).toHaveURL(/\/admin$/); // already signed in → sent to the dashboard
  });

  test("4. write a post and save it as a draft: it is not public; preview shows it", async () => {
    await page.getByRole("link", { name: "New post" }).first().click();
    await expect(page).toHaveURL(/\/admin\/posts\/new/);
    await page.getByLabel("Title", { exact: true }).fill(title);
    await expect(page.getByLabel("URL slug")).toHaveValue(slug);
    await page.getByLabel(/Short description/).fill("A short description that is comfortably longer than twenty characters.");
    await page.getByLabel("Category").selectOption("lifestyle");
    await page.getByLabel(/SEO title/).fill("E2E SEO title");
    await page.getByTestId("editor").click();
    await page.keyboard.type(body);
    await vis(page, "save-draft").click();
    await toast(page, "Draft saved");
    // The address changes from /new to the saved post's id (a UUID), not just any slug-like word.
    await expect(page).toHaveURL(/\/admin\/posts\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    // Regression: saving must not leave a second (hidden) copy of the editor behind.
    await expect(page.getByTestId("editor")).toHaveCount(1);
    await expect(page.getByTestId("preview")).toHaveCount(1);
    // Preview works as soon as the post has been saved.
    await expect(vis(page, "preview")).toBeEnabled();
    await expectNotPublic(anon, slug, title);
    expect(await (await anon.request.get("/journal")).text()).not.toContain(title);

    const [preview] = await Promise.all([page.context().waitForEvent("page"), vis(page, "preview").click()]);
    await expect(preview.getByRole("heading", { level: 1 })).toContainText(title);
    await expect(preview.getByTestId("article")).toContainText("Consistency beats intensity");
    await expect(preview.getByText("Draft: only you can see this.")).toBeVisible();
    await preview.close();
  });

  test("5. publish: the post appears in the blog, on the home page and in the RSS feed", async () => {
    await vis(page, "publish").click();
    await toast(page, "Article published");
    const journal = await anon.newPage();
    await journal.goto("/journal");
    await expect(journal.getByRole("link", { name: title }).first()).toBeVisible();
    await journal.getByRole("link", { name: title }).first().click();
    await expect(journal.getByRole("heading", { level: 1 })).toContainText(title);
    await expect(journal.getByTestId("article")).toContainText("Consistency beats intensity");
    expect(await journal.title()).toContain("E2E SEO title");
    await journal.goto("/");
    await expect(journal.getByText(title).first()).toBeVisible();
    expect(await (await anon.request.get("/journal/rss.xml")).text()).toContain(title);
    await journal.close();
  });

  test("6. edit the title: the change is live straight away", async () => {
    // The router may keep an earlier copy of the editor hidden in the page: edit the visible one.
    await page.getByLabel("Title", { exact: true }).locator("visible=true").fill(editedTitle);
    await vis(page, "publish").click();
    await toast(page, "Article updated");
    expect(await (await anon.request.get(`/journal/${slug}`)).text()).toContain(editedTitle);
  });

  test("7. unpublish removes it from the site; delete removes it for good", async () => {
    await vis(page, "unpublish").click();
    await vis(page, "unpublish-confirm").click();
    // The editor swaps "Unpublish" for "Save draft" once the server has moved the post back to drafts.
    await expect(vis(page, "save-draft")).toBeVisible();
    await expectNotPublic(anon, slug, editedTitle);
    await vis(page, "delete-post").click();
    await vis(page, "delete-post-confirm").click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByTestId("post-row").filter({ hasText: editedTitle })).toHaveCount(0);
  });

  test("8. sign out blocks the admin area again", async () => {
    await page.getByTestId("sign-out").click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
