/**
 * JOURNAL ARTICLE CARD — three layouts for the same article:
 *   md   image above, then category, title, short description, date (grids)
 *   lg   the featured / lead article: larger image and title
 *   row  compact line: title and date with a small image (lists)
 * Whole card is one link. No boxes or borders; the photo and type do the work.
 */
import Link from "next/link";
import Image from "next/image";
import type { PostCard } from "@/lib/posts";
import { formatDate } from "@/lib/posts";
import { cn } from "@/lib/cn";

export function JournalCard({
  post,
  size = "md",
  priority = false,
}: {
  post: PostCard;
  size?: "md" | "lg" | "row";
  /** Kept for older call sites; the Journal is always on dark now. */
  tone?: "light" | "dark";
  priority?: boolean;
}) {
  const meta = `${post.category?.name ?? "Journal"} · ${post.readingMinutes} min read`;

  if (size === "row") {
    return (
      <article className="group relative grid grid-cols-[minmax(0,1fr)_96px] items-center gap-5 border-t rule py-6 sm:grid-cols-[minmax(0,1fr)_128px]">
        <div className="min-w-0">
          <p className="label-mono text-[11px] text-steel">{meta}</p>
          <h3 className="t-h3 mt-2.5 break-words">
            <Link href={`/journal/${post.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {post.title}
            </Link>
          </h3>
          <time dateTime={post.publishedAt?.toISOString()} className="mt-2.5 block text-[14px] text-steel">
            {formatDate(post.publishedAt)}
          </time>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden bg-charcoal">
          {post.coverImage && (
            <Image
              src={post.coverImage.url}
              alt={post.coverImage.alt || ""}
              fill
              sizes="128px"
              className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.05]"
            />
          )}
        </div>
      </article>
    );
  }

  const lg = size === "lg";
  return (
    <article className="group relative flex flex-col">
      <div className={cn("relative overflow-hidden bg-charcoal", lg ? "aspect-[16/10]" : "aspect-[4/3]")}>
        {post.coverImage && (
          <Image
            src={post.coverImage.url}
            alt={post.coverImage.alt || ""}
            fill
            priority={priority}
            sizes={lg ? "(min-width:1024px) 55vw, 100vw" : "(min-width:1024px) 28vw, (min-width:640px) 50vw, 100vw"}
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
          />
        )}
      </div>
      <p className="label-mono mt-6 text-[11px] text-steel">{meta}</p>
      <h3 className={cn("mt-3 break-words", lg ? "t-h2" : "t-h3")}>
        <Link href={`/journal/${post.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
          {post.title}
        </Link>
      </h3>
      <p className={cn("mt-3.5 line-clamp-3 text-ash", lg ? "max-w-xl text-[17px] leading-relaxed" : "text-[15px] leading-relaxed")}>{post.excerpt}</p>
      <time dateTime={post.publishedAt?.toISOString()} className="mt-4 text-[14px] text-steel">
        {formatDate(post.publishedAt)}
      </time>
    </article>
  );
}
