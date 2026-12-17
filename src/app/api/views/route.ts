import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { SLUG_RE } from "@/lib/validation";

/** Records an article view. Only public posts count; bots and bursts are ignored. */
export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  if (/bot|crawl|spider|preview|headless/i.test(ua)) return new NextResponse(null, { status: 204 });
  if (!(await rateLimit("views", 60, 60_000))) return new NextResponse(null, { status: 429 });

  let slug: unknown;
  try {
    slug = (await req.json())?.slug;
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  if (typeof slug !== "string" || !SLUG_RE.test(slug)) return new NextResponse(null, { status: 400 });

  const now = new Date();
  const post = await db.post.findFirst({
    where: { slug, status: { in: ["PUBLISHED", "SCHEDULED"] }, publishedAt: { lte: now } },
    select: { id: true },
  });
  if (!post) return new NextResponse(null, { status: 404 });

  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  await db.$transaction([
    db.post.update({ where: { id: post.id }, data: { viewCount: { increment: 1 } } }),
    db.postViewDaily.upsert({
      where: { postId_date: { postId: post.id, date: day } },
      create: { postId: post.id, date: day, views: 1 },
      update: { views: { increment: 1 } },
    }),
  ]);
  return new NextResponse(null, { status: 204 });
}
