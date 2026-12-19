/**
 * Shared test setup. Every test gets its OWN visitor address (X-Forwarded-For),
 * so the backend's per-visitor rate limits never leak between tests or runs.
 * Tests that exercise the rate limit itself pick a fixed address instead.
 */
import { test as base, expect } from "@playwright/test";
import { randomInt } from "node:crypto";

export const randomVisitorIp = () => `10.${randomInt(0, 256)}.${randomInt(0, 256)}.${randomInt(1, 255)}`;

export const test = base.extend<{ visitorIp: string }>({
  visitorIp: [
    async ({ context }, use) => {
      const ip = randomVisitorIp();
      await context.setExtraHTTPHeaders({ "x-forwarded-for": ip });
      await use(ip);
    },
    { auto: true },
  ],
});
export { expect };

/** Test rows are tagged so they are easy to find and delete: e2e-<stamp>-<n>@example.com */
export const testEmail = (tag = "") => `e2e-${Date.now()}${tag}@example.com`;
