/**
 * END-TO-END TEST: the Get Started form pre-fills from ?programme=, shows
 * validation errors, and shows the thank-you message after a valid submission.
 */
import { test, expect } from "@playwright/test";

test("Get Started form validates and submits", async ({ page }) => {
  await page.goto("/get-started?programme=strength-training");
  await expect(page.locator("#goal")).toHaveValue("Get stronger");
  await expect(page.locator("#message")).toHaveValue(/Strength Training/);

  // Server-side validation
  await page.fill("#name", "A");
  await page.fill("#email", "not-an-email");
  await page.getByRole("button", { name: "Book my consultation" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "check the highlighted" })).toBeVisible();
  await expect(page.locator("#email-error")).toBeVisible();

  // Valid submission
  await page.fill("#name", "Test Visitor");
  await page.fill("#email", "visitor@example.com");
  await page.fill("#phone", "+44 7700 900000");
  await page.getByRole("button", { name: "Book my consultation" }).click();
  await expect(page.getByTestId("enquiry-success")).toContainText("Thanks, Test.");
});
