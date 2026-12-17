import "server-only";
import { connection } from "next/server";
import { db } from "@/lib/db";
import type { Prisma, PostStatus } from "@/generated/prisma/client";

/** Admin read model. Never cached: editors always see the live database. */

export async function getDashboard() {
  await connection(); // always request-time: admin data is live and per-user
  const now = new Date();
  const since = new Date(now.getTime() - 29 * 86_400_000);
  since.setUTCHours(0, 0, 0, 0);
  const [published, drafts, scheduled, categories, newEnquiries, totalViews, recentPublished, recentlyEdited, daily, top] =
    await Promise.all([
      db.post.count({ where: { status: "PUBLISHED" } }),
      db.post.count({ where: { status: "DRAFT" } }),
      db.post.count({ where: { status: "SCHEDULED", publishedAt: { gt: now } } }),
      db.category.count(),
      db.enquiry.count({ where: { status: "NEW" } }),
      db.post.aggregate({ _sum: { viewCount: true } }),
      db.post.findMany({
        where: { status: { in: ["PUBLISHED", "SCHEDULED"] }, publishedAt: { lte: now } },
        orderBy: { publishedAt: "desc" },
        take: 5,
        select: { id: true, title: true, slug: true, publishedAt: true, viewCount: true, category: { select: { name: true } } },
      }),
      db.post.findMany({
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: { id: true, title: true, status: true, updatedAt: true, publishedAt: true },
      }),
      db.postViewDaily.groupBy({ by: ["date"], where: { date: { gte: since } }, _sum: { views: true } }),
      db.post.findMany({ where: { viewCount: { gt: 0 } }, orderBy: { viewCount: "desc" }, take: 5, select: { id: true, title: true, slug: true, viewCount: true } }),
    ]);

  const byDay = new Map(daily.map((d) => [d.date.toISOString().slice(0, 10), d._sum.views ?? 0]));
  const trend = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(since.getTime() + i * 86_400_000).toISOString().slice(0, 10);
    return { date: d, views: byDay.get(d) ?? 0 };
  });

  return {
    counts: { published, drafts, scheduled, categories, newEnquiries, views: totalViews._sum.viewCount ?? 0 },
    recentPublished,
    recentlyEdited,
    trend,
    top,
  };
}

export type PostFilter = { status?: string; category?: string; q?: string };

export async function listPosts({ status, category, q }: PostFilter) {
  await connection(); // always request-time: admin data is live and per-user
  const now = new Date();
  const where: Prisma.PostWhereInput = {};
  if (status === "draft") where.status = "DRAFT";
  if (status === "published") Object.assign(where, { status: { in: ["PUBLISHED", "SCHEDULED"] as PostStatus[] }, publishedAt: { lte: now } });
  if (status === "scheduled") Object.assign(where, { status: "SCHEDULED", publishedAt: { gt: now } });
  if (category) where.categoryId = category;
  if (q) where.OR = [{ title: { contains: q, mode: "insensitive" } }, { slug: { contains: q, mode: "insensitive" } }];
  return db.post.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: 200,
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      featured: true,
      publishedAt: true,
      updatedAt: true,
      viewCount: true,
      authorName: true,
      category: { select: { name: true } },
    },
  });
}

export async function getPostForEdit(id: string) {
  await connection(); // always request-time: admin data is live and per-user
  return db.post.findUnique({
    where: { id },
    include: { coverImage: { select: { id: true, url: true, alt: true } }, category: { select: { name: true, slug: true } } },
  });
}

export async function listCategories() {
  await connection(); // always request-time: admin data is live and per-user
  return db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true, description: true, _count: { select: { posts: true } } },
  });
}

export async function listMedia() {
  await connection(); // always request-time: admin data is live and per-user
  return db.media.findMany({
    orderBy: { createdAt: "desc" },
    take: 300,
    select: { id: true, url: true, alt: true, width: true, height: true, sizeBytes: true, createdAt: true, _count: { select: { coverFor: true } } },
  });
}

export async function listEnquiries(status?: string) {
  await connection(); // always request-time: admin data is live and per-user
  const s = status === "contacted" ? "CONTACTED" : status === "closed" ? "CLOSED" : status === "new" ? "NEW" : undefined;
  return db.enquiry.findMany({ where: s ? { status: s } : {}, orderBy: { createdAt: "desc" }, take: 300 });
}

export async function listTeam() {
  await connection(); // always request-time: admin data is live and per-user
  return db.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { sessions: true } } },
  });
}

/** Effective public state, taking scheduled times into account. */
export function displayStatus(p: { status: PostStatus; publishedAt: Date | null }) {
  if (p.status === "DRAFT") return "Draft" as const;
  if (p.publishedAt && p.publishedAt.getTime() > Date.now()) return "Scheduled" as const;
  return "Published" as const;
}
