/**
 * BLOG REPOSITORY — the only file that talks to the `posts` table.
 * Built on a Supabase client, so Row Level Security applies to every query:
 * with the anonymous client only published posts are visible; with the
 * owner's client everything is.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { HttpError } from "../http/errors.js";
import type { AdminPost, AdminPostSummary, DocNode, PostStatus } from "./types.js";

type Row = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: DocNode;
  category: string | null;
  author_name: string;
  status: PostStatus;
  seo_title: string | null;
  seo_description: string | null;
  reading_minutes: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

const CARD_COLS = "id,title,slug,excerpt,category,author_name,status,reading_minutes,published_at,updated_at,created_at";
const FULL_COLS = `${CARD_COLS},content,seo_title,seo_description`;

export type PostWrite = {
  title: string;
  slug: string;
  excerpt: string;
  content: DocNode;
  category: string | null;
  authorName: string;
  seoTitle: string | null;
  seoDescription: string | null;
  readingMinutes: number;
  status: PostStatus;
  publishedAt: string | null;
};

const toRecord = (r: Row): AdminPost => ({
  id: r.id,
  title: r.title,
  slug: r.slug,
  excerpt: r.excerpt,
  content: r.content,
  category: r.category,
  authorName: r.author_name,
  status: r.status,
  seoTitle: r.seo_title,
  seoDescription: r.seo_description,
  readingMinutes: r.reading_minutes,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  publishedAt: r.published_at,
});

const toRow = (w: PostWrite) => ({
  title: w.title,
  slug: w.slug,
  excerpt: w.excerpt,
  content: w.content,
  category: w.category,
  author_name: w.authorName,
  seo_title: w.seoTitle,
  seo_description: w.seoDescription,
  reading_minutes: w.readingMinutes,
  status: w.status,
  published_at: w.publishedAt,
});

/** Maps a database error to an HttpError (a duplicate slug becomes a friendly 409). */
function fail(error: { code?: string; message: string }, what: string): never {
  if (error.code === "23505") throw new HttpError(409, "Another article already uses this URL.", { slug: "Another article already uses this URL. Change the slug." });
  if (error.code === "42501" || error.code === "PGRST301") throw new HttpError(403, "You are not allowed to do that.");
  throw new Error(`${what}: ${error.message}`);
}

export type PostsRepo = ReturnType<typeof createPostsRepo>;

/** `now` is the database's clock (see src/db/supabase.ts), so these filters agree with the database's own visibility rule. */
export function createPostsRepo(db: SupabaseClient, now: () => Date = () => new Date()) {
  const published = () => db.from("posts").select(CARD_COLS, { count: "exact" }).eq("status", "published").lte("published_at", now().toISOString());

  return {
    // ── public reads ──
    async listPublished(o: { offset: number; limit: number; category?: string; excludeId?: string }) {
      let q = published().order("published_at", { ascending: false }).range(o.offset, o.offset + o.limit - 1);
      if (o.category) q = q.eq("category", o.category);
      if (o.excludeId) q = q.neq("id", o.excludeId);
      const { data, error, count } = await q;
      if (error) fail(error, "list posts");
      return { rows: (data as unknown as Row[]).map(toRecord), total: count ?? 0 };
    },
    async getPublishedBySlug(slug: string) {
      const { data, error } = await db
        .from("posts")
        .select(FULL_COLS)
        .eq("slug", slug)
        .eq("status", "published")
        .lte("published_at", now().toISOString())
        .maybeSingle();
      if (error) fail(error, "get post");
      return data ? toRecord(data as unknown as Row) : null;
    },
    async publishedCategories() {
      const { data, error } = await db
        .from("posts")
        .select("category")
        .eq("status", "published")
        .lte("published_at", now().toISOString())
        .limit(2000);
      if (error) fail(error, "count categories");
      return (data as unknown as { category: string | null }[]).map((r) => r.category);
    },
    async publishedSlugs() {
      const { data, error } = await db
        .from("posts")
        .select("slug,updated_at")
        .eq("status", "published")
        .lte("published_at", now().toISOString())
        .order("published_at", { ascending: false })
        .limit(2000);
      if (error) fail(error, "list slugs");
      return (data as { slug: string; updated_at: string }[]).map((r) => ({ slug: r.slug, updatedAt: r.updated_at }));
    },

    // ── owner reads and writes (need the owner's client) ──
    async adminList(): Promise<AdminPostSummary[]> {
      const { data, error } = await db
        .from("posts")
        .select("id,title,slug,category,author_name,status,published_at,updated_at,created_at")
        .order("updated_at", { ascending: false })
        .limit(1000);
      if (error) fail(error, "list admin posts");
      return (data as unknown as Row[]).map((r) => ({
        id: r.id,
        title: r.title,
        slug: r.slug,
        category: r.category,
        authorName: r.author_name,
        status: r.status,
        publishedAt: r.published_at,
        updatedAt: r.updated_at,
        createdAt: r.created_at,
      }));
    },
    async adminGet(id: string) {
      const { data, error } = await db.from("posts").select(FULL_COLS).eq("id", id).maybeSingle();
      if (error) fail(error, "get admin post");
      return data ? toRecord(data as unknown as Row) : null;
    },
    async insert(w: PostWrite) {
      const { data, error } = await db.from("posts").insert(toRow(w)).select(FULL_COLS).single();
      if (error) fail(error, "create post");
      return toRecord(data as unknown as Row);
    },
    async update(id: string, w: Partial<PostWrite>) {
      const row = toRow(w as PostWrite);
      const patch = Object.fromEntries(Object.entries(row).filter(([, v]) => v !== undefined));
      const { data, error } = await db.from("posts").update(patch).eq("id", id).select(FULL_COLS).maybeSingle();
      if (error) fail(error, "update post");
      return data ? toRecord(data as unknown as Row) : null;
    },
    async remove(id: string) {
      const { data, error } = await db.from("posts").delete().eq("id", id).select("id");
      if (error) fail(error, "delete post");
      return (data?.length ?? 0) > 0;
    },
  };
}
