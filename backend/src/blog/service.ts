/**
 * BLOG SERVICE — all blog rules in one place, with no HTTP code.
 *
 *   Public:  listPublished, getArticle, getRelated, getCategories, getSlugs
 *   Owner:   listAll, getForEdit, preview, save, setStatus, remove
 *
 * Which posts a caller can see or change is decided by the database (Row Level
 * Security): hand this service a repository built on the visitor's client and
 * it only ever sees published posts; on the owner's client it sees everything.
 */
import { HttpError, notFound, unprocessable } from "../http/errors.js";
import { categories, categoryBySlug } from "./categories.js";
import { extractToc, renderArticleHtml } from "./render.js";
import type { PostsRepo, PostWrite } from "./repository.js";
import { flattenErrors, postInputSchema, statusInputSchema } from "./schema.js";
import { readingMinutes, textFromJson, wordCount } from "./text.js";
import type { AdminPost, Article, PostCard } from "./types.js";

export const MAX_PAGE_SIZE = 50;

export function toCard(p: AdminPost): PostCard {
  const cat = categoryBySlug(p.category);
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    publishedAt: p.publishedAt,
    readingMinutes: p.readingMinutes,
    authorName: p.authorName,
    category: cat ? { name: cat.name, slug: cat.slug } : null,
  };
}

export function toArticle(p: AdminPost): Article {
  const contentHtml = renderArticleHtml(p.content);
  return {
    ...toCard(p),
    contentHtml,
    toc: extractToc(contentHtml),
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    updatedAt: p.updatedAt,
    status: p.status,
  };
}

export function createBlogService(repo: PostsRepo, now: () => Date = () => new Date()) {
  return {
    // ───────── public ─────────
    async listPublished(o: { page?: number; limit?: number; category?: string; excludeId?: string }) {
      const limit = Math.min(Math.max(o.limit ?? 9, 1), MAX_PAGE_SIZE);
      const page = Math.max(o.page ?? 1, 1);
      const { rows, total } = await repo.listPublished({ offset: (page - 1) * limit, limit, category: o.category, excludeId: o.excludeId });
      return { posts: rows.map(toCard), total, pages: Math.max(1, Math.ceil(total / limit)) };
    },

    async getArticle(slug: string): Promise<Article> {
      const post = await repo.getPublishedBySlug(slug);
      if (!post) throw notFound("Article not found.");
      return toArticle(post);
    },

    /** Up to three other articles, preferring the same category. */
    async getRelated(slug: string): Promise<PostCard[]> {
      const post = await repo.getPublishedBySlug(slug);
      if (!post) throw notFound("Article not found.");
      const same = post.category ? (await repo.listPublished({ offset: 0, limit: 3, category: post.category, excludeId: post.id })).rows : [];
      if (same.length >= 3) return same.map(toCard);
      const others = (await repo.listPublished({ offset: 0, limit: 6, excludeId: post.id })).rows.filter((r) => !same.some((s) => s.id === r.id));
      return [...same, ...others].slice(0, 3).map(toCard);
    },

    async getCategories() {
      const used = await repo.publishedCategories();
      return categories.map((c) => ({ name: c.name, slug: c.slug, description: c.description as string, count: used.filter((u) => u === c.slug).length }));
    },

    getSlugs: () => repo.publishedSlugs(),

    // ───────── owner ─────────
    listAll: () => repo.adminList(),

    async getForEdit(id: string) {
      const post = await repo.adminGet(id);
      if (!post) throw notFound("Article not found.");
      return post;
    },

    async preview(id: string) {
      return toArticle(await this.getForEdit(id));
    },

    /** Creates (no id) or updates a post. `intent: "publish"` makes it live, `"draft"` keeps or returns it to draft. */
    async save(id: string | null, input: unknown): Promise<AdminPost> {
      const parsed = postInputSchema.safeParse(input);
      if (!parsed.success) throw unprocessable(flattenErrors(parsed.error));
      const v = parsed.data;

      const existing = id ? await repo.adminGet(id) : null;
      if (id && !existing) throw notFound("Article not found.");

      const text = textFromJson(v.content);
      const publish = v.intent === "publish";
      const write: PostWrite = {
        title: v.title,
        slug: v.slug,
        excerpt: v.excerpt,
        content: v.content,
        category: v.category,
        authorName: v.authorName,
        seoTitle: v.seoTitle,
        seoDescription: v.seoDescription,
        readingMinutes: readingMinutes(text),
        status: publish ? "published" : "draft",
        // The first publication date is kept for good, even if the post is unpublished and published again.
        publishedAt: publish ? (existing?.publishedAt ?? now().toISOString()) : (existing?.publishedAt ?? null),
      };
      if (!existing) return repo.insert(write);
      const updated = await repo.update(existing.id, write);
      if (!updated) throw notFound("Article not found.");
      return updated;
    },

    async setStatus(id: string, input: unknown): Promise<AdminPost> {
      const parsed = statusInputSchema.safeParse(input);
      if (!parsed.success) throw unprocessable(flattenErrors(parsed.error));
      const existing = await this.getForEdit(id);
      if (parsed.data.status === "published" && wordCount(textFromJson(existing.content)) < 20) {
        throw new HttpError(422, "Write at least 20 words before publishing.", { content: "Write at least 20 words before publishing." });
      }
      const updated = await repo.update(id, {
        status: parsed.data.status,
        publishedAt: parsed.data.status === "published" ? (existing.publishedAt ?? now().toISOString()) : existing.publishedAt,
      });
      if (!updated) throw notFound("Article not found.");
      return updated;
    },

    async remove(id: string) {
      if (!(await repo.remove(id))) throw notFound("Article not found.");
    },
  };
}

export type BlogService = ReturnType<typeof createBlogService>;
