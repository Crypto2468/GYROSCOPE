import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { ApiError, api } from "@/lib/api";
import type { ArticleJson, Category, PostCardJson } from "@/lib/api-types";

/**
 * Cached public read model for the blog (the "Journal"), fetched from the backend API.
 * Results are cached and tagged "posts"; admin actions call updateTag("posts"), so
 * publishing, editing, unpublishing and deleting show up immediately. The short
 * "minutes" lifetime also picks up changes made outside the website.
 * If the backend is unreachable these functions throw ApiError; pages show an error state.
 */
export const POSTS_PER_PAGE = 9;

export type PostCard = Omit<PostCardJson, "publishedAt"> & { publishedAt: Date | null };
export type Article = Omit<ArticleJson, "publishedAt" | "updatedAt"> & { publishedAt: Date | null; updatedAt: Date };

const card = (p: PostCardJson): PostCard => ({ ...p, publishedAt: p.publishedAt ? new Date(p.publishedAt) : null });

export async function getLatestPosts(limit = 4): Promise<PostCard[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("minutes");
  return (await api<{ posts: PostCardJson[] }>(`/api/posts?limit=${limit}`)).posts.map(card);
}

export async function getFeaturedPost(): Promise<PostCard | null> {
  "use cache";
  cacheTag("posts");
  cacheLife("minutes");
  return (await api<{ posts: PostCardJson[] }>("/api/posts?limit=1")).posts.map(card)[0] ?? null;
}

export async function getPostsPage(opts: { page?: number; categorySlug?: string }): Promise<{ posts: PostCard[]; total: number; pages: number }> {
  "use cache";
  cacheTag("posts");
  cacheLife("minutes");
  const qs = new URLSearchParams({ page: String(opts.page ?? 1), limit: String(POSTS_PER_PAGE) });
  if (opts.categorySlug) qs.set("category", opts.categorySlug);
  const res = await api<{ posts: PostCardJson[]; total: number; pages: number }>(`/api/posts?${qs}`);
  return { ...res, posts: res.posts.map(card) };
}

/** The published article, or null when it doesn't exist (or isn't published). */
export async function getPublicPost(slug: string): Promise<Article | null> {
  "use cache";
  cacheTag("posts", `post:${slug}`);
  cacheLife("minutes");
  try {
    const a = await api<ArticleJson>(`/api/posts/${encodeURIComponent(slug)}`);
    return { ...a, publishedAt: a.publishedAt ? new Date(a.publishedAt) : null, updatedAt: new Date(a.updatedAt) };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function getRelatedPosts(slug: string): Promise<PostCard[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("minutes");
  return (await api<PostCardJson[]>(`/api/posts/${encodeURIComponent(slug)}/related`)).map(card);
}

export async function getPublicCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("minutes");
  return api<Category[]>("/api/categories");
}

export async function getSitemapPosts(): Promise<{ slug: string; updatedAt: Date }[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");
  return (await api<{ slug: string; updatedAt: string }[]>("/api/posts/slugs")).map((p) => ({ slug: p.slug, updatedAt: new Date(p.updatedAt) }));
}

export function formatDate(d: Date | string | null | undefined, style: "short" | "long" = "short") {
  if (!d) return "";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: style === "short" ? "short" : "long",
    year: "numeric",
    timeZone: "Europe/London",
  });
}
