import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

/**
 * Public read model for the Journal.
 * Only PUBLISHED posts, and SCHEDULED posts whose time has passed, are ever
 * returned. Drafts never leave this file. Results are cached and tagged;
 * admin mutations call updateTag("posts") so changes appear immediately.
 * The short "minutes" lifetime lets scheduled posts appear on time.
 */

export const POSTS_PER_PAGE = 9;

function visibleNow(): Prisma.PostWhereInput {
  return { status: { in: ["PUBLISHED", "SCHEDULED"] }, publishedAt: { lte: new Date() } };
}

const cardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  publishedAt: true,
  readingMinutes: true,
  authorName: true,
  featured: true,
  category: { select: { name: true, slug: true } },
  coverImage: { select: { url: true, alt: true, width: true, height: true } },
} satisfies Prisma.PostSelect;

export type PostCard = Prisma.PostGetPayload<{ select: typeof cardSelect }>;

export async function getLatestPosts(limit = 4): Promise<PostCard[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("minutes");
  return db.post.findMany({
    where: visibleNow(),
    orderBy: { publishedAt: "desc" },
    take: limit,
    select: cardSelect,
  });
}

export async function getFeaturedPost(): Promise<PostCard | null> {
  "use cache";
  cacheTag("posts");
  cacheLife("minutes");
  const featured = await db.post.findFirst({
    where: { ...visibleNow(), featured: true },
    orderBy: { publishedAt: "desc" },
    select: cardSelect,
  });
  if (featured) return featured;
  return db.post.findFirst({ where: visibleNow(), orderBy: { publishedAt: "desc" }, select: cardSelect });
}

export async function getPostsPage({
  page = 1,
  categorySlug,
  excludeId,
}: {
  page?: number;
  categorySlug?: string;
  excludeId?: string;
}): Promise<{ posts: PostCard[]; total: number; pages: number }> {
  "use cache";
  cacheTag("posts");
  cacheLife("minutes");
  const where: Prisma.PostWhereInput = {
    ...visibleNow(),
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(excludeId ? { id: { not: excludeId } } : {}),
  };
  const [posts, total] = await Promise.all([
    db.post.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * POSTS_PER_PAGE,
      take: POSTS_PER_PAGE,
      select: cardSelect,
    }),
    db.post.count({ where }),
  ]);
  return { posts, total, pages: Math.max(1, Math.ceil(total / POSTS_PER_PAGE)) };
}

const articleSelect = {
  ...cardSelect,
  contentHtml: true,
  seoTitle: true,
  seoDescription: true,
  updatedAt: true,
  categoryId: true,
} satisfies Prisma.PostSelect;

export type Article = Prisma.PostGetPayload<{ select: typeof articleSelect }>;

export async function getPublicPost(slug: string): Promise<Article | null> {
  "use cache";
  cacheTag("posts", `post:${slug}`);
  cacheLife("minutes");
  return db.post.findFirst({ where: { slug, ...visibleNow() }, select: articleSelect });
}

export async function getRelatedPosts(categoryId: string | null, excludeId: string): Promise<PostCard[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("minutes");
  const sameCategory = categoryId
    ? await db.post.findMany({
        where: { ...visibleNow(), categoryId, id: { not: excludeId } },
        orderBy: { publishedAt: "desc" },
        take: 3,
        select: cardSelect,
      })
    : [];
  if (sameCategory.length >= 3) return sameCategory;
  const others = await db.post.findMany({
    where: { ...visibleNow(), id: { notIn: [excludeId, ...sameCategory.map((p) => p.id)] } },
    orderBy: { publishedAt: "desc" },
    take: 3 - sameCategory.length,
    select: cardSelect,
  });
  return [...sameCategory, ...others];
}

export async function getPublicCategories() {
  "use cache";
  cacheTag("posts", "categories");
  cacheLife("minutes");
  const cats = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      _count: { select: { posts: { where: visibleNow() } } },
    },
  });
  return cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description, count: c._count.posts }));
}

export async function getSitemapPosts() {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");
  return db.post.findMany({ where: visibleNow(), select: { slug: true, updatedAt: true }, orderBy: { publishedAt: "desc" } });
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
