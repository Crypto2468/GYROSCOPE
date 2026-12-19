import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createBlogService } from "../src/blog/service.js";
import { renderArticleHtml } from "../src/blog/render.js";
import { HttpError } from "../src/http/errors.js";
import { doc, fakeRepo, words } from "./helpers.js";

const base = {
  title: "A good title",
  slug: "a-good-title",
  excerpt: "A short description that is long enough to pass.",
  content: doc(words(30)),
  category: "nutrition",
  authorName: "Chris",
  intent: "draft" as const,
};

async function rejects(p: Promise<unknown>, status: number, field?: string) {
  await assert.rejects(p, (e: unknown) => {
    assert.ok(e instanceof HttpError, "expected an HttpError");
    assert.equal(e.status, status);
    if (field) assert.ok(e.fieldErrors?.[field], `expected an error for "${field}"`);
    return true;
  });
}

describe("blog service: validation", () => {
  it("rejects a short title, bad slug, unknown category and non-document content", async () => {
    const blog = createBlogService(fakeRepo());
    await rejects(blog.save(null, { ...base, title: "ab" }), 422, "title");
    await rejects(blog.save(null, { ...base, slug: "Not A Slug" }), 422, "slug");
    await rejects(blog.save(null, { ...base, category: "nope" }), 422, "category");
    await rejects(blog.save(null, { ...base, content: "<script>alert(1)</script>" }), 422, "content");
    await rejects(blog.save(null, { ...base, seoTitle: "x".repeat(71) }), 422, "seoTitle");
  });

  it("needs at least 20 words to publish, but not to save a draft", async () => {
    const blog = createBlogService(fakeRepo());
    await rejects(blog.save(null, { ...base, content: doc("too short"), intent: "publish" }), 422, "content");
    const draft = await blog.save(null, { ...base, content: doc("too short") });
    assert.equal(draft.status, "draft");
  });
});

describe("blog service: draft / publish / unpublish / delete", () => {
  it("runs the whole life cycle and keeps the first publication date", async () => {
    const repo = fakeRepo();
    const blog = createBlogService(repo);

    const draft = await blog.save(null, base);
    assert.equal(draft.status, "draft");
    assert.equal(draft.publishedAt, null);
    assert.equal((await blog.listPublished({})).total, 0, "drafts are not public");
    await rejects(blog.getArticle(draft.slug), 404);

    const live = await blog.save(draft.id, { ...base, intent: "publish" });
    assert.equal(live.status, "published");
    assert.ok(live.publishedAt);
    assert.equal((await blog.listPublished({})).total, 1);
    assert.equal((await blog.getArticle(draft.slug)).title, "A good title");

    const edited = await blog.save(draft.id, { ...base, title: "Edited title", intent: "publish" });
    assert.equal(edited.publishedAt, live.publishedAt, "editing keeps the publication date");

    const hidden = await blog.setStatus(draft.id, { status: "draft" });
    assert.equal(hidden.status, "draft");
    assert.equal(hidden.publishedAt, live.publishedAt);
    await rejects(blog.getArticle(draft.slug), 404);

    const again = await blog.setStatus(draft.id, { status: "published" });
    assert.equal(again.publishedAt, live.publishedAt, "re-publishing keeps the original date");

    await blog.remove(draft.id);
    await rejects(blog.getForEdit(draft.id), 404);
    await rejects(blog.remove(draft.id), 404);
  });

  it("refuses to publish a post that is too short via the status endpoint", async () => {
    const repo = fakeRepo();
    const blog = createBlogService(repo);
    const d = await blog.save(null, { ...base, content: doc("tiny") });
    await rejects(blog.setStatus(d.id, { status: "published" }), 422, "content");
    await rejects(blog.setStatus(d.id, { status: "archived" }), 422, "status");
  });

  it("lists categories with counts and related posts", async () => {
    const blog = createBlogService(fakeRepo());
    for (const [i, category] of ["nutrition", "nutrition", "lifestyle"].entries()) {
      await blog.save(null, { ...base, title: `Post number ${i}`, slug: `post-${i}`, category, intent: "publish" });
    }
    const cats = await blog.getCategories();
    assert.equal(cats.find((c) => c.slug === "nutrition")?.count, 2);
    assert.equal(cats.find((c) => c.slug === "lifestyle")?.count, 1);
    const related = await blog.getRelated("post-0");
    assert.deepEqual(related.map((r) => r.slug).sort(), ["post-1", "post-2"]);
  });
});

describe("renderer", () => {
  it("escapes markup, drops unsafe links, unknown nodes and images", () => {
    const html = renderArticleHtml({
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: '<script>alert("x")</script>' }] },
        { type: "paragraph", content: [{ type: "text", text: "bad link", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] },
        { type: "image", attrs: { src: "https://example.com/a.png", alt: "x" } },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Hello World" }] },
        { type: "paragraph", content: [{ type: "text", text: "ext", marks: [{ type: "link", attrs: { href: "https://example.com" } }] }] },
      ],
    });
    assert.ok(!html.includes("<script"));
    assert.ok(!html.includes("javascript:"));
    assert.ok(!html.includes("<img"));
    assert.ok(html.includes('<h2 id="hello-world">Hello World</h2>'));
    assert.ok(html.includes('rel="noopener noreferrer"'));
  });
});

describe("database clock", () => {
  it("stamps publication dates by the database's clock, never ahead of it", async () => {
    const { createDbClock, CLOCK_SAFETY_MS } = await import("../src/db/supabase.js");
    const clock = createDbClock();
    // This server's clock runs 12 s ahead of the database's.
    const local = Date.now();
    const dbTime = new Date(Math.floor((local - 12_000) / 1000) * 1000).toUTCString();
    clock.observe(dbTime, local - 40, local + 40);
    const stamped = clock.now().getTime();
    const dbNow = local - 12_000; // the database's real "now" (within a second)
    assert.ok(stamped <= dbNow, `publication date ${dbNow - stamped}ms in the past, never in the database's future`);
    assert.ok(dbNow - stamped <= CLOCK_SAFETY_MS + 1500, "and only a few seconds behind");
  });

  it("falls back to this server's clock (minus the margin) before any response was seen", async () => {
    const { createDbClock, CLOCK_SAFETY_MS } = await import("../src/db/supabase.js");
    const d = Date.now() - createDbClock().now().getTime();
    assert.ok(Math.abs(d - CLOCK_SAFETY_MS) < 200);
    assert.equal(createDbClock().offsetMs, 0);
  });

  it("publishes with the injected database clock", async () => {
    const repo = fakeRepo();
    const fixed = new Date("2026-06-01T10:00:00.000Z");
    const svc = createBlogService(repo, () => fixed);
    const saved = await svc.save(null, { ...base, intent: "publish" });
    assert.equal(saved.publishedAt, fixed.toISOString());
  });
});
