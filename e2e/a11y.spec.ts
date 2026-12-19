/**
 * Automated accessibility scan (axe-core, WCAG 2.1 A/AA rules) of every public
 * page at desktop and phone width. Read-only. Automated scans catch roughly a
 * third of issues; they complement, not replace, manual keyboard and screen reader checks.
 */
import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";

const pages = ["/", "/programmes", "/programmes/strength-training", "/personal-training", "/transformations", "/transformations/daniel-r", "/about", "/get-started", "/journal", "/journal/protein-simplified", "/privacy", "/terms"];

for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]] as const) {
  test.describe(`accessibility (${name})`, () => {
    test.use({ viewport });
    for (const path of pages) {
      test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        // Reveals start at opacity 0 until scrolled to; show everything so contrast is measured on final colours.
        await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in")));
        await page.waitForTimeout(1200);
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target}`)).toEqual([]);
      });
    }
  });
}
