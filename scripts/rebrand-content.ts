/**
 * One-off content update for the rebrand: replaces "GYROSCOPE" in the
 * articles already stored in the database (author name, titles, text, SEO).
 * Safe to run more than once.
 *
 *   npx tsx scripts/rebrand-content.ts
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const swap = (v: string | null) =>
  v == null ? v : v.replace(/GYROSCOPE Coaching/g, "Performance Elite Coaching").replace(/GYROSCOPE/g, "Performance Elite").replace(/Gyroscope/g, "Performance Elite");

async function main() {
  const posts = await db.post.findMany();
  let changed = 0;
  for (const p of posts) {
    const data = {
      title: swap(p.title)!,
      excerpt: swap(p.excerpt)!,
      authorName: swap(p.authorName)!,
      seoTitle: swap(p.seoTitle),
      seoDescription: swap(p.seoDescription),
      contentHtml: swap(p.contentHtml)!,
      contentJson: JSON.parse(swap(JSON.stringify(p.contentJson))!),
    };
    if (JSON.stringify(data) !== JSON.stringify({ title: p.title, excerpt: p.excerpt, authorName: p.authorName, seoTitle: p.seoTitle, seoDescription: p.seoDescription, contentHtml: p.contentHtml, contentJson: p.contentJson })) {
      await db.post.update({ where: { id: p.id }, data });
      changed++;
    }
  }
  console.log(`Updated ${changed} of ${posts.length} articles.`);
}

main().finally(() => db.$disconnect());
