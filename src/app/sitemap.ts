/**
 * SITEMAP (/sitemap.xml) — tells search engines which pages exist.
 * Static pages are listed by hand below; programmes, stories, Journal
 * categories and published articles are added automatically.
 * EDIT HERE: add a new static page's path to the `pages` list.
 */
import type { MetadataRoute } from "next";
import { programmes } from "@/content/programmes";
import { stories } from "@/content/stories";
import { getPublicCategories, getSitemapPosts } from "@/lib/posts";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // If the backend is down the static pages are still listed.
  const [posts, cats] = await Promise.all([getSitemapPosts().catch(() => []), getPublicCategories().catch(() => [])]);
  const pages = ["", "/about", "/programmes", "/personal-training", "/transformations", "/journal", "/get-started", "/privacy", "/terms"];
  return [
    ...pages.map((p) => ({ url: `${SITE}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...programmes.map((p) => ({ url: `${SITE}/programmes/${p.slug}`, priority: 0.7 })),
    ...stories.map((s) => ({ url: `${SITE}/transformations/${s.slug}`, priority: 0.4 })),
    ...cats.filter((c) => c.count > 0).map((c) => ({ url: `${SITE}/journal/category/${c.slug}`, priority: 0.5 })),
    ...posts.map((p) => ({ url: `${SITE}/journal/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
  ];
}
