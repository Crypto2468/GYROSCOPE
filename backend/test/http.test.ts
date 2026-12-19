import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadConfig } from "../src/config.js";
import { fakeForms, startApp } from "./helpers.js";

describe("http", () => {
  it("GET /health works without touching the database", async () => {
    const app = await startApp();
    const res = await fetch(`${app.base}/health`);
    assert.equal(res.status, 200);
    assert.equal((await res.json()).status, "ok");
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    await app.close();
  });

  it("returns 404 for unknown paths and 405 for the wrong method", async () => {
    const app = await startApp();
    assert.equal((await fetch(`${app.base}/nope`)).status, 404);
    assert.equal((await fetch(`${app.base}/health`, { method: "POST" })).status, 405);
    await app.close();
  });

  it("refuses every admin endpoint without a token (401) before touching the database", async () => {
    const app = await startApp();
    const id = "11111111-1111-1111-1111-111111111111";
    const calls: [string, string][] = [
      ["GET", "/api/admin/me"],
      ["GET", "/api/admin/posts"],
      ["POST", "/api/admin/posts"],
      ["GET", `/api/admin/posts/${id}`],
      ["PUT", `/api/admin/posts/${id}`],
      ["POST", `/api/admin/posts/${id}/status`],
      ["GET", `/api/admin/posts/${id}/preview`],
      ["DELETE", `/api/admin/posts/${id}`],
    ];
    for (const [method, path] of calls) {
      const res = await fetch(`${app.base}${path}`, { method, headers: { "content-type": "application/json" }, body: method === "GET" || method === "DELETE" ? undefined : "{}" });
      assert.equal(res.status, 401, `${method} ${path}`);
    }
    await app.close();
  });

  it("only sends CORS headers to allowed origins", async () => {
    const app = await startApp({ allowedOrigins: ["https://site.example"] });
    const ok = await fetch(`${app.base}/health`, { headers: { origin: "https://site.example" } });
    assert.equal(ok.headers.get("access-control-allow-origin"), "https://site.example");
    const bad = await fetch(`${app.base}/health`, { headers: { origin: "https://evil.example" } });
    assert.equal(bad.headers.get("access-control-allow-origin"), null);
    const pre = await fetch(`${app.base}/api/admin/posts`, { method: "OPTIONS", headers: { origin: "https://site.example" } });
    assert.equal(pre.status, 204);
    assert.match(pre.headers.get("access-control-allow-headers") ?? "", /Authorization/);
    await app.close();
  });

  it("rejects malformed input with clear errors", async () => {
    const app = await startApp();
    assert.equal((await fetch(`${app.base}/api/posts?category=Bad Slug`)).status, 400);
    assert.equal((await fetch(`${app.base}/api/posts?exclude=nope`)).status, 400);
    const bad = await fetch(`${app.base}/api/enquiries`, { method: "POST", body: "not json" });
    assert.equal(bad.status, 400);
    const invalid = await fetch(`${app.base}/api/enquiries`, { method: "POST", body: JSON.stringify({ name: "x", email: "nope", goal: "" }) });
    assert.equal(invalid.status, 422);
    const body = await invalid.json();
    assert.ok(body.errors.name && body.errors.email && body.errors.goal);
    await app.close();
  });
});

describe("config", () => {
  it("fails fast with a readable message when required variables are missing", () => {
    assert.throws(() => loadConfig({} as NodeJS.ProcessEnv), /SUPABASE_URL/);
  });
  it("parses the allowed origins list", () => {
    const c = loadConfig({ SUPABASE_URL: "https://x.supabase.co", FORMS_DATABASE_URL: "postgresql://u:p@h:6543/postgres", SUPABASE_PUBLISHABLE_KEY: "k".repeat(30), ALLOWED_ORIGINS: "https://a.com/, https://b.com" } as NodeJS.ProcessEnv);
    assert.deepEqual(c.allowedOrigins, ["https://a.com", "https://b.com"]);
    assert.equal(c.port, 4000);
  });
});

describe("public forms", () => {
  it("validates, then writes through the forms store", async () => {
    const forms = fakeForms();
    const app = await startApp({ forms });
    try {
      const bad = await fetch(`${app.base}/api/subscribers`, { method: "POST", body: JSON.stringify({ email: "nope" }) });
      assert.equal(bad.status, 422);
      assert.equal(forms.subscribers.length, 0);
      for (let i = 0; i < 2; i++) {
        const ok = await fetch(`${app.base}/api/subscribers`, { method: "POST", body: JSON.stringify({ email: "A@Example.com" }) });
        assert.equal(ok.status, 201);
      }
      assert.deepEqual(forms.subscribers, ["a@example.com"]);
      const enq = await fetch(`${app.base}/api/enquiries`, { method: "POST", body: JSON.stringify({ name: "Sam Lee", email: "sam@example.com", goal: "Build strength" }) });
      assert.equal(enq.status, 201);
      assert.equal(forms.enquiries.length, 1);
    } finally {
      await app.close();
    }
  });

  it("rate-limits repeated submissions", async () => {
    const app = await startApp();
    try {
      const codes: number[] = [];
      for (let i = 0; i < 7; i++) codes.push((await fetch(`${app.base}/api/subscribers`, { method: "POST", body: JSON.stringify({ email: `u${i}@example.com` }) })).status);
      assert.deepEqual(codes, [201, 201, 201, 201, 201, 429, 429]);
    } finally {
      await app.close();
    }
  });
});
