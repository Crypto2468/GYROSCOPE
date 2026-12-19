/**
 * Newsletter sign-up (the footer form, shown on every page), on desktop and phone: validation,
 * a saved subscription, a repeat address accepted without error (so addresses
 * can't be probed), and the rate limit (6th attempt from one visitor is refused).
 * Writes at most one subscriber row, e2e-<stamp>@example.com (see e2e/README.md).
 */
import { test, expect, testEmail } from "./fixtures";

const writeForReal = process.env.E2E_SKIP_FORM_WRITES !== "1";

for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]] as const) {
  test.describe(`newsletter (${name})`, () => {
    test.use({ viewport });

    test("rejects a bad address with a visible message", async ({ page }) => {
      await page.goto("/journal");
      const field = page.getByLabel("Email address").last(); // footer copy
      await field.fill("not-an-email");
      await field.press("Enter");
      await expect(page.getByRole("status").filter({ hasText: /valid email/i }).first()).toBeVisible();
    });

    test("saves a subscription, and a repeat is accepted quietly", async ({ page }) => {
      test.skip(!writeForReal, "E2E_SKIP_FORM_WRITES=1");
      const email = testEmail(`-nl-${name}`);
      await page.goto("/journal");
      const field = page.getByLabel("Email address");
      await expect(field).toHaveCount(1);
      const status = field.locator("xpath=ancestor::form").getByRole("status");
      // The same address twice: both are accepted with the same message, so addresses can't be probed.
      for (const attempt of [1, 2]) {
        await field.fill(email);
        await Promise.all([page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/journal"), field.press("Enter")]);
        await expect(status, `attempt ${attempt}`).toContainText(/on the list/i);
      }
    });
  });
}

test("the 6th sign-up from one visitor is rate limited", async ({ page }) => {
  test.skip(!writeForReal, "E2E_SKIP_FORM_WRITES=1");
  const email = testEmail("-rl"); // the same address every time, so at most one row is stored
  await page.goto("/journal");
  const field = page.getByLabel("Email address").last();
  const message = field.locator("xpath=ancestor::form").getByRole("status");
  // Submit once and wait for THIS submission's server response (not a message left by the previous one).
  const submit = async () => {
    await field.fill(email);
    await Promise.all([page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/journal"), field.press("Enter")]);
  };
  for (let i = 1; i <= 5; i++) {
    await submit();
    await expect(message).toContainText(/on the list/i);
  }
  await submit();
  await expect(message).toContainText(/too many/i);
});
