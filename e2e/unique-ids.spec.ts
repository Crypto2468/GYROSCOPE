/**
 * REGRESSION: element ids must be unique on every page, including pages that
 * contain two copies of a form (newsletter in the page and the footer) and
 * after client-side navigation (the router keeps earlier pages mounted but
 * hidden). Duplicate ids break label→field binding and aria-describedby.
 * Needs no sign-in.
 */
import { test, expect, type Page } from "@playwright/test";

async function duplicateIds(page: Page) {
  return page.evaluate(() => {
    const seen = new Map<string, number>();
    document.querySelectorAll("[id]").forEach((el) => seen.set(el.id, (seen.get(el.id) ?? 0) + 1));
    return [...seen].filter(([, n]) => n > 1).map(([id]) => id);
  });
}

const pages = ["/", "/get-started", "/get-started?programme=strength-training", "/journal", "/journal/protein-simplified", "/about", "/programmes", "/personal-training", "/admin/login"];

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(`unique ids (${viewport.width}px)`, () => {
    test.use({ viewport });

    for (const path of pages) {
      test(`no duplicate ids on ${path}`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        expect(await duplicateIds(page)).toEqual([]);
      });
    }

    test("no duplicate ids after navigating between pages with forms", async ({ page }) => {
      await page.goto("/");
      for (const href of ["/journal", "/get-started", "/journal", "/get-started"]) {
        await page.evaluate((h) => (window as unknown as { next: { router: { push(u: string): void } } }).next.router.push(h), href);
        await page.waitForURL(`**${href}`);
        await page.waitForLoadState("networkidle");
        expect(await duplicateIds(page)).toEqual([]);
      }
    });
  });
}

test("the newsletter form on /journal labels and describes its own field, and appears once", async ({ page }) => {
  await page.goto("/journal");
  const fields = page.getByLabel("Email address");
  await expect(fields).toHaveCount(1);
  const describedBy = await fields.first().getAttribute("aria-describedby");
  expect(await fields.first().evaluate((el, d) => el.closest("form")?.querySelector(`[id="${d}"]`) != null, describedBy)).toBe(true);
});

test("the Journal shows its newest article once: featured above, not repeated in the grid", async ({ page }) => {
  await page.goto("/journal");
  const featured = page.getByTestId("featured-article").getByRole("link");
  await expect(featured).toBeVisible();
  const href = await featured.getAttribute("href");
  await expect(page.getByTestId("journal-grid").locator(`a[href="${href}"]`)).toHaveCount(0);
  await expect(page.locator(`a[href="${href}"]`)).toHaveCount(1);
});
