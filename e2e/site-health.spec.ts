/**
 * SITE HEALTH — every public page loads, shows its main content, and runs
 * without browser errors (hydration mismatches, failed scripts, uncaught
 * exceptions), on desktop and phone. Also checks the blog's real 404s,
 * feeds and sitemap, and that the migrated six posts render.
 */
import { test, expect } from "./fixtures";

const pages = [
  ["/", /./], ["/programmes", /./], ["/programmes/strength-training", /./], ["/personal-training", /./], ["/transformations", /./],
  ["/about", /./], ["/get-started", /consultation/i], ["/journal", /Journal/i], ["/journal/protein-simplified", /Protein, simplified/],
  ["/journal/category/nutrition", /Nutrition/i], ["/admin/login", /Sign in/i],
] as const;

for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]] as const) {
  test.describe(`site health (${name})`, () => {
    test.use({ viewport });

    for (const [path, content] of pages) {
      test(`${path} loads cleanly`, async ({ page }) => {
        const problems: string[] = [];
        page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
        page.on("console", (m) => {
          const t = m.text();
          if (m.type() === "error" && !/Failed to load resource.*(unsplash|404)/i.test(t)) problems.push(`console.error: ${t}`);
          if (/hydrat|did not match|Text content does not match/i.test(t)) problems.push(`hydration: ${t}`);
        });
        const res = await page.goto(path);
        expect(res?.status()).toBe(200);
        await page.waitForLoadState("networkidle");
        await expect(page.locator("main, body").first()).toContainText(content);
        expect(problems).toEqual([]);
      });
    }
  });
}

test("the six migrated posts are listed and each article opens", async ({ page }) => {
  await page.goto("/journal");
  const articleLinks = async () =>
    [...new Set(await page.locator('main a[href^="/journal/"]').evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).getAttribute("href")!)))].filter(
      (h) => !/^\/journal\/(category|rss)/.test(h),
    );
  // The list streams in after the page shell: wait for it rather than reading too early.
  await expect.poll(async () => (await articleLinks()).length).toBeGreaterThanOrEqual(6);
  for (const h of (await articleLinks()).slice(0, 6)) {
    const res = await page.goto(h);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("article")).toContainText(/\w{4,}/);
  }
});

test("unknown articles and categories are real 404s, never a blank 200", async ({ page }) => {
  expect((await page.goto("/journal/definitely-not-a-post"))?.status()).toBe(404);
  expect((await page.goto("/journal/category/nope"))?.status()).toBe(404);
});

test("feeds and sitemap are valid", async ({ request }) => {
  const rss = await request.get("/journal/rss.xml");
  expect(rss.status()).toBe(200);
  expect(((await rss.text()).match(/<item>/g) ?? []).length).toBeGreaterThanOrEqual(6);
  const map = await request.get("/sitemap.xml");
  expect(map.status()).toBe(200);
  expect(await map.text()).toContain("/journal/protein-simplified");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
});
