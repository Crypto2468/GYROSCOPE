import { test, expect, type Page, type BrowserContext } from "@playwright/test";
import path from "node:path";

/**
 * Full admin → public publishing workflow.
 * Needs ADMIN_EMAIL / ADMIN_PASSWORD for an existing admin (see README: npm run admin:create).
 */
const email = process.env.ADMIN_EMAIL!;
const password = process.env.ADMIN_PASSWORD!;
const stamp = Date.now();
const title = `E2E test article ${stamp}`;
const slug = `e2e-test-article-${stamp}`;
const editedTitle = `E2E edited article ${stamp}`;

const body =
  "Consistency beats intensity when you are building a training habit that lasts. " +
  "Pick three sessions a week you can keep even on your busiest days, and protect them like meetings. " +
  "Track your lifts, sleep and steps so your coach can adjust the plan with real data rather than guesswork.";

/**
 * A non-public article must never render. With Cache Components, a slug that
 * wasn't prerendered streams the not-found page (noindex) and may carry a 200
 * status on its first request; a prerendered one returns a hard 404.
 */
async function expectNotPublic(ctx: BrowserContext, s: string, ...titles: string[]) {
  const res = await ctx.request.get(`/journal/${s}`);
  const html = await res.text();
  for (const t of titles) expect(html).not.toContain(t);
  expect(html).toContain("Page not found");
  expect(html).toMatch(/<meta name="robots" content="noindex"/);
  expect([200, 404]).toContain(res.status());
}

async function toast(page: Page, text: string | RegExp) {
  await expect(page.getByTestId("toast").filter({ hasText: text }).first()).toBeVisible();
}

test.describe.serial("Admin blog workflow", () => {
  let page: Page;
  let anon: BrowserContext; // a separate, signed-out visitor
  test.beforeAll(async ({ browser }) => {
    test.skip(!email || !password, "Set ADMIN_EMAIL and ADMIN_PASSWORD to run this test.");
    page = await (await browser.newContext()).newPage();
    anon = await browser.newContext();
  });
  test.afterAll(async () => {
    await page?.context().close();
    await anon?.close();
  });

  test("1. unauthenticated visitors are sent to the login page", async () => {
    await page.goto("/admin/posts");
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fposts/);
    // No public registration route exists.
    expect((await page.request.post("/api/auth/sign-up/email", { data: { email: "x@y.z", password: "abcdefghijk", name: "x" } })).ok()).toBe(false);
    // Upload API refuses anonymous requests.
    expect((await page.request.post("/api/admin/upload")).status()).toBe(401);
  });

  test("2. wrong password is rejected, then admin logs in", async () => {
    await page.goto("/admin/login");
    await page.fill("#email", email);
    await page.fill("#password", "definitely-wrong-password");
    await page.click("button[type=submit]");
    await expect(page.getByTestId("login-error")).toContainText("incorrect");
    await page.fill("#password", password);
    await page.click("button[type=submit]");
    await expect(page).toHaveURL(/\/admin$/);
  });

  test("3. dashboard loads", async () => {
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByTestId("stat-published")).toBeVisible();
    await expect(page.getByTestId("stat-drafts")).toBeVisible();
    await expect(page.getByTestId("stat-categories")).toBeVisible();
  });

  test("4–7. create a post, upload a cover, add content and category, save as draft", async () => {
    await page.getByRole("link", { name: "New article" }).first().click();
    await expect(page).toHaveURL(/\/admin\/posts\/new/);
    await page.fill("#title", title);
    await expect(page.locator("#slug")).toHaveValue(slug);
    await page.fill("#excerpt", "An end-to-end test article that checks drafts stay private and published posts appear.");

    // Cover upload
    await page.getByTestId("choose-cover").click();
    await page.getByTestId("picker-file").setInputFiles(path.join(__dirname, "fixtures", "cover.jpg"));
    await page.fill("#picker-alt", "Gimbal test graphic");
    await page.getByTestId("picker-upload").click();
    await expect(page.getByTestId("cover-preview")).toBeVisible();

    // Rich content: heading, paragraph, bold, list, quote
    const ed = page.getByTestId("editor");
    await ed.click();
    await page.getByRole("button", { name: "Heading", exact: true }).click();
    await page.keyboard.type("Why consistency wins");
    await page.keyboard.press("Enter");
    await page.keyboard.type(body);
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Bold" }).click();
    await page.keyboard.type("Key takeaway:");
    await page.getByRole("button", { name: "Bold" }).click();
    await page.keyboard.type(" protect your sessions.");
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Bulleted list" }).click();
    await page.keyboard.type("Three sessions a week");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Track your lifts");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Quote" }).click();
    await page.keyboard.type("Small wins, repeated.");

    await page.selectOption("#category", { label: "Workout Tips" });
    await page.getByTestId("save-draft").click();
    await toast(page, "Draft saved.");
    await expect(page).toHaveURL(/\/admin\/posts\/(?!new)[a-z0-9]+$/);
    // Reload so only the saved article's editor is in the page (Next keeps the
    // previous route mounted but hidden for instant back navigation).
    await page.reload();
    await expect(page.locator("#title")).toHaveValue(title);
    await expect(page.locator("#category")).toHaveValue(/.+/);
  });

  test("8. the draft is not visible on the public site", async () => {
    await expectNotPublic(anon, slug, title, body.slice(0, 40));
    const journal = await (await anon.request.get("/journal")).text();
    expect(journal).not.toContain(title);
    const home = await (await anon.request.get("/")).text();
    expect(home).not.toContain(title);
  });

  test("9–10. publish, then it appears in the Journal and the homepage", async () => {
    await page.getByTestId("publish").click();
    await toast(page, "Published");
    const pub = await anon.newPage();
    await pub.goto("/journal");
    await expect(pub.getByTestId("journal-grid")).toContainText(title);
    await pub.goto("/");
    await expect(pub.getByTestId("latest-articles")).toContainText(title);
    await pub.close();
  });

  test("11. the article page opens and renders the content", async () => {
    const pub = await anon.newPage();
    await pub.goto("/journal");
    await pub.getByTestId("journal-grid").getByRole("link", { name: title }).click();
    await expect(pub).toHaveURL(new RegExp(`/journal/${slug}$`));
    const article = pub.getByTestId("article");
    await expect(article.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(article.getByRole("heading", { level: 2, name: "Why consistency wins" })).toBeVisible();
    await expect(article.locator("strong", { hasText: "Key takeaway:" })).toBeVisible();
    await expect(article.locator("blockquote")).toContainText("Small wins, repeated.");
    await expect(article.getByText("Workout Tips").first()).toBeVisible();
    await pub.close();
  });

  test("12–13. edit the published article and see the change publicly", async () => {
    await page.fill("#title", editedTitle);
    await expect(page.locator("#slug")).toHaveValue(slug); // slug stays stable after first save
    await page.getByTestId("publish").click(); // "Update"
    await toast(page, "Published");
    const pub = await anon.newPage();
    await pub.goto(`/journal/${slug}`);
    await expect(pub.getByRole("heading", { level: 1 })).toHaveText(editedTitle);
    await pub.close();
  });

  test("14–15. unpublish hides it; delete removes it", async () => {
    await page.getByTestId("unpublish").click();
    await page.getByTestId("unpublish-confirm").click();
    await toast(page, "Unpublished");
    await expectNotPublic(anon, slug, editedTitle, body.slice(0, 40));
    expect(await (await anon.request.get("/journal")).text()).not.toContain(editedTitle);
    expect(await (await anon.request.get("/")).text()).not.toContain(editedTitle);

    await page.getByTestId("delete-post").click();
    await page.getByTestId("delete-post-confirm").click();
    await expect(page).toHaveURL(/\/admin\/posts$/);
    await expect(page.getByTestId("posts-table").filter({ visible: true })).not.toContainText(editedTitle);
    await expectNotPublic(anon, slug, editedTitle);
  });

  test("16–18. logout, then the admin area is blocked", async () => {
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin/posts/new");
    await expect(page).toHaveURL(/\/admin\/login/);
    expect((await page.request.post("/api/admin/upload")).status()).toBe(401);
  });
});
