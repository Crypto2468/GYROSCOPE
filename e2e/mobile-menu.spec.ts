/**
 * Phone menu: the menu button must open a visible, full-height menu and its
 * links must navigate. (Guards against the menu opening with zero height.)
 */
import { test, expect, devices } from "@playwright/test";

test.use({ ...devices["iPhone 13"], defaultBrowserType: undefined });

test("phone menu opens and navigates", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).tap();
  const menu = page.locator("#mobile-menu");
  await expect(menu).toBeVisible();
  const box = await menu.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThan(300);
  await menu.getByRole("link", { name: /About/ }).tap();
  await expect(page).toHaveURL(/\/about$/);
  await expect(menu).toBeHidden();
});
