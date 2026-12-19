/**
 * Motion guarantees (see "MOTION SYSTEM" in src/app/globals.css):
 *  - content is never hidden for visitors without JavaScript or who prefer reduced motion
 *  - scroll reveals do play for everyone else, and a CSS fail-safe shows everything even if the observer never runs
 *  - animations cause no layout shift (Core Web Vitals CLS stays in the "good" band, < 0.1)
 *  - the native cursor is untouched
 * Read-only: no data is written.
 */
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

const hiddenReveals = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => getComputedStyle(el).opacity !== "1").length,
  );

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("every revealable block is visible", async ({ page }) => {
    await page.goto("/");
    expect(await page.locator("[data-reveal]").count()).toBeGreaterThan(10);
    await expect.poll(() => hiddenReveals(page)).toBe(0);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("nothing starts hidden or moves", async ({ page }) => {
    await page.goto("/");
    expect(await hiddenReveals(page)).toBe(0);
    const moving = await page.evaluate(() =>
      document.getAnimations().filter((a) => a instanceof CSSAnimation && a.playState === "running" && (a.effect?.getTiming().duration as number) > 1).length,
    );
    expect(moving).toBe(0);
  });
});

test("scroll reveals play, and the fail-safe shows everything without scrolling", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const lastBlock = page.locator("[data-reveal]").last();
  // Far below the first screen and not yet scrolled to: still waiting.
  expect(await lastBlock.evaluate((el) => el.classList.contains("is-in"))).toBe(false);
  expect(await lastBlock.evaluate((el) => getComputedStyle(el).opacity)).toBe("0");
  // Scrolling to it reveals it.
  await lastBlock.scrollIntoViewIfNeeded();
  await expect(lastBlock).toHaveClass(/is-in/);
  await expect.poll(() => lastBlock.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
});

test("the fail-safe reveals content that was never scrolled to (3s)", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const lastBlock = page.locator("[data-reveal]").last();
  expect(await lastBlock.evaluate((el) => el.classList.contains("is-in"))).toBe(false);
  await expect.poll(() => lastBlock.evaluate((el) => getComputedStyle(el).opacity), { timeout: 6000 }).toBe("1");
});

test("the native cursor is untouched", async ({ page }) => {
  await page.goto("/");
  const custom = await page.evaluate(() => {
    const bad: string[] = [];
    for (const sheet of [...document.styleSheets]) {
      try {
        for (const rule of [...sheet.cssRules]) {
          const t = rule.cssText;
          if (/cursor\s*:\s*(none|url)/i.test(t)) bad.push(t.slice(0, 80));
        }
      } catch {}
    }
    return bad;
  });
  expect(custom).toEqual([]);
  expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).toBe("auto");
});

for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]] as const) {
  test(`no layout shift while the page loads and is scrolled (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    for (const path of ["/", "/programmes", "/about", "/journal"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += viewport.height * 0.7) {
        await page.evaluate((yy) => window.scrollTo(0, yy), y);
        await page.waitForTimeout(80);
      }
      const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
      expect(cls, `${path} CLS`).toBeLessThan(0.1);
    }
  });
}
