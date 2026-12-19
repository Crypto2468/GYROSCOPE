import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createApp } from "../src/app.js";
import type { Db } from "../src/db/supabase.js";
import type { PostsRepo, PostWrite } from "../src/blog/repository.js";
import type { AdminPost } from "../src/blog/types.js";
import type { FormsStore } from "../src/forms/store.js";

const silent = { info() {}, warn() {}, error() {} };

/** A database that fails the test if anything tries to reach it. */
export const noDb: Db = {
  anon: () => {
    throw new Error("database must not be used in this test");
  },
  asUser: () => {
    throw new Error("database must not be used in this test");
  },
  now: () => new Date(),
};

/** Records form submissions instead of writing them. */
export function fakeForms(): FormsStore & { enquiries: unknown[]; subscribers: string[] } {
  const enquiries: unknown[] = [];
  const subscribers: string[] = [];
  return {
    enquiries,
    subscribers,
    async addEnquiry(e) { enquiries.push(e); },
    async addSubscriber(email) { if (!subscribers.includes(email)) subscribers.push(email); },
    async close() {},
  };
}

export async function startApp(opts: { allowedOrigins?: string[]; db?: Db; forms?: FormsStore } = {}) {
  const server: Server = createServer(
    createApp({ config: { allowedOrigins: opts.allowedOrigins ?? [], trustProxy: false }, db: opts.db ?? noDb, forms: opts.forms ?? fakeForms(), logger: silent }),
  );
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { base, close: () => new Promise<void>((r) => server.close(() => r())) };
}

/** In-memory stand-in for the posts table. */
export function fakeRepo(seed: AdminPost[] = []): PostsRepo & { rows: AdminPost[] } {
  const rows = [...seed];
  const apply = (p: AdminPost, w: Partial<PostWrite>): AdminPost => ({
    ...p,
    ...(w.title !== undefined && { title: w.title }),
    ...(w.slug !== undefined && { slug: w.slug }),
    ...(w.excerpt !== undefined && { excerpt: w.excerpt }),
    ...(w.content !== undefined && { content: w.content }),
    ...(w.category !== undefined && { category: w.category }),
    ...(w.authorName !== undefined && { authorName: w.authorName }),
    ...(w.seoTitle !== undefined && { seoTitle: w.seoTitle }),
    ...(w.seoDescription !== undefined && { seoDescription: w.seoDescription }),
    ...(w.readingMinutes !== undefined && { readingMinutes: w.readingMinutes }),
    ...(w.status !== undefined && { status: w.status }),
    ...(w.publishedAt !== undefined && { publishedAt: w.publishedAt }),
  });
  const live = () => rows.filter((r) => r.status === "published" && r.publishedAt && new Date(r.publishedAt) <= new Date());
  return {
    rows,
    async listPublished(o) {
      const f = live().filter((r) => (!o.category || r.category === o.category) && r.id !== o.excludeId);
      return { rows: f.slice(o.offset, o.offset + o.limit), total: f.length };
    },
    async getPublishedBySlug(slug) {
      return live().find((r) => r.slug === slug) ?? null;
    },
    async publishedCategories() {
      return live().map((r) => r.category);
    },
    async publishedSlugs() {
      return live().map((r) => ({ slug: r.slug, updatedAt: r.updatedAt }));
    },
    async adminList() {
      return rows;
    },
    async adminGet(id) {
      return rows.find((r) => r.id === id) ?? null;
    },
    async insert(w) {
      const now = new Date().toISOString();
      const row = apply({ id: crypto.randomUUID(), createdAt: now, updatedAt: now } as AdminPost, w);
      rows.push(row);
      return row;
    },
    async update(id, w) {
      const i = rows.findIndex((r) => r.id === id);
      if (i < 0) return null;
      rows[i] = apply(rows[i], w);
      return rows[i];
    },
    async remove(id) {
      const i = rows.findIndex((r) => r.id === id);
      if (i < 0) return false;
      rows.splice(i, 1);
      return true;
    },
  };
}

export const doc = (text: string) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] });
export const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(" ");
