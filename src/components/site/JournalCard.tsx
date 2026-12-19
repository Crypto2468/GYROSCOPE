/**
 * JOURNAL ARTICLE CARD — text-only (blogs have no images). Three layouts:
 *   md   category and reading time, title, short description, date (grids)
 *   lg   the lead article: larger title with a gold rule on top
 *   row  compact line: title and date (lists)
 * The whole card is one link. A hairline (gold for the lead) and the type do the work.
 */
import Link from "next/link";
import type { PostCard } from "@/lib/posts";
import { formatDate } from "@/lib/posts";
import { cn } from "@/lib/cn";

export function JournalCard({
  post,
  size = "md",
}: {
  post: PostCard;
  size?: "md" | "lg" | "row";
  /** Kept for older call sites; the Journal is always on dark. */
  tone?: "light" | "dark";
  priority?: boolean;
}) {
  const meta = `${post.category?.name ?? "Journal"} · ${post.readingMinutes} min read`;
  const date = (
    <time dateTime={post.publishedAt?.toISOString()} className="text-[14px] text-steel">
      {formatDate(post.publishedAt)}
    </time>
  );

  if (size === "row") {
    return (
      <article className="group relative border-t rule py-6 transition-colors duration-500 hover:border-gold/60">
        <p className="label-mono text-[11px] text-steel">{meta}</p>
        <h3 className="t-h3 mt-2.5 break-words transition-colors group-hover:text-gold">
          <Link href={`/journal/${post.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {post.title}
          </Link>
        </h3>
        <div className="mt-2.5">{date}</div>
      </article>
    );
  }

  const lg = size === "lg";
  return (
    <article className={cn("group relative flex flex-col border-t pt-7 transition-colors duration-500", lg ? "border-gold/60" : "rule hover:border-gold/60")}>
      <p className="label-mono text-[11px] text-steel">{meta}</p>
      <h3 className={cn("mt-4 break-words transition-colors group-hover:text-gold", lg ? "t-h2" : "t-h3")}>
        <Link href={`/journal/${post.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
          {post.title}
        </Link>
      </h3>
      <p className={cn("mt-4 line-clamp-4 text-ash", lg ? "max-w-xl text-[17px] leading-relaxed" : "text-[15px] leading-relaxed")}>{post.excerpt}</p>
      <div className="mt-5">{date}</div>
    </article>
  );
}
