/**
 * RSS FEED (/journal/rss.xml) — the 20 latest published Journal articles,
 * for feed readers and newsletter tools. Drafts are never included.
 */
import { getLatestPosts } from "@/lib/posts";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const posts = await getLatestPosts(20).catch(() => null);
  if (!posts) return new Response("The feed is temporarily unavailable.", { status: 503, headers: { "Retry-After": "60" } });
  const items = posts
    .map(
      (p) => `<item><title>${esc(p.title)}</title><link>${SITE}/journal/${p.slug}</link><guid>${SITE}/journal/${p.slug}</guid>` +
        `<pubDate>${p.publishedAt?.toUTCString() ?? ""}</pubDate><description>${esc(p.excerpt)}</description>` +
        (p.category ? `<category>${esc(p.category.name)}</category>` : "") + `</item>`,
    )
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Chris Labrooy | Performance Elite — Journal</title><link>${SITE}/journal</link><description>Training, nutrition and lifestyle advice from Performance Elite coaches.</description><language>en-gb</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
