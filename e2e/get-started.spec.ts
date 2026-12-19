/**
 * END-TO-END TEST: the Get Started form pre-fills from ?programme=, shows
 * validation errors, saves a valid enquiry and shows the thank-you message.
 * Runs on desktop and on a phone-sized screen.
 *
 * A valid submission writes one real enquiry to the connected Supabase project
 * (name "E2E Test Visitor", email e2e-<timestamp>@example.com) so the whole
 * chain website → backend → database is exercised. Delete those rows with the
 * SQL in e2e/README.md. Set E2E_SKIP_FORM_WRITES=1 to skip the write.
 */
import type { Page } from "@playwright/test";
import { test, expect, testEmail } from "./fixtures";

const writeForReal = process.env.E2E_SKIP_FORM_WRITES !== "1";

const screens = [
  { name: "desktop", viewport: { width: 1440, height: 900 } },
  { name: "phone", viewport: { width: 390, height: 844 } },
];

async function openForm(page: Page) {
  await page.goto("/get-started?programme=strength-training");
  const form = page.getByTestId("enquiry-form");
  await expect(form).toBeVisible();
  return form;
}

for (const screen of screens) {
  test.describe(`Get Started form (${screen.name})`, () => {
    test.use({ viewport: screen.viewport });

    test("there is exactly one form, pre-filled from the programme", async ({ page }) => {
      const form = await openForm(page);
      await expect(page.getByTestId("enquiry-form")).toHaveCount(1);
      await expect(page.locator('select[name="goal"]')).toHaveCount(1);
      await expect(form.getByLabel("Main goal")).toHaveValue("Get stronger");
      await expect(form.getByLabel(/Anything we should know/)).toHaveValue(/Strength Training/);
    });

    test("labels focus their own fields", async ({ page }) => {
      const form = await openForm(page);
      for (const label of ["Full name *", "Email *", "Phone (optional)", "Anything we should know? (optional)"]) {
        await form.getByText(label, { exact: true }).click();
        await expect(form.getByLabel(label, { exact: true })).toBeFocused();
      }
    });

    test("shows field errors, then saves a valid entry and confirms", async ({ page }) => {
      const form = await openForm(page);
      await form.getByLabel("Full name *").fill("A");
      await form.getByLabel("Email *").fill("not-an-email");
      await form.getByRole("button", { name: "Book my consultation" }).click();
      await expect(page.getByRole("alert").filter({ hasText: "check the highlighted" })).toBeVisible();
      const emailField = form.getByLabel("Email *");
      await expect(emailField).toHaveAttribute("aria-invalid", "true");
      // The error message is the field's accessible description (bound to this form's own field).
      await expect(emailField).toHaveAccessibleDescription(/valid email/i);

      if (!writeForReal) return;
      await form.getByLabel("Full name *").fill("E2E Test Visitor");
      await form.getByLabel("Email *").fill(testEmail(`-${screen.name}`));
      await form.getByLabel("Phone (optional)").fill("+44 7700 900000");
      await form.getByRole("button", { name: "Book my consultation" }).click();
      await expect(page.getByTestId("enquiry-success")).toContainText("Thanks, E2E.");
      await expect(page.getByTestId("enquiry-form")).toHaveCount(0); // the form is replaced by the confirmation
    });
  });
}
