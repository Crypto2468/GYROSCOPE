/**
 * JOURNAL ARTICLE CARD — cover, category, reading time, title, short
 * description, author, date and "Read more". size="lg" is the featured layout.
 */
import Link from "next/link";
import Image from "next/image";
import type { PostCard } from "@/lib/posts";
import { formatDate } from "@/lib/posts";
import { cn } from "@/lib/cn";

export function JournalCard({
  post,
  size = "md",
  tone = "light",
  priority = false,
}: {
  post: PostCard;
  size?: "md" | "lg";
  tone?: "light" | "dark";
  priority?: boolean;
}) {
  const dark = tone === "dark";
  const lg = size === "lg";
  return (
    <article className={cn("group relative flex flex-col gap-4", lg && "lg:grid lg:grid-cols-12 lg:gap-x-12")}>
      <div className={cn("relative overflow-hidden", lg ? "aspect-[16/10] lg:col-span-7 lg:row-span-5" : "aspect-[4/3]", dark ? "bg-charcoal" : "bg-fog")}>
        {post.coverImage && (
          <Image
            src={post.coverImage.url}
            alt={post.coverImage.alt || ""}
            fill
            priority={priority}
            sizes={lg ? "(min-width:1024px) 58vw, 100vw" : "(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"}
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
          />
        )}
      </div>
      <p className={cn("font-mono text-[11px] uppercase tracking-[0.18em]", dark ? "text-steel" : "text-slate", lg && "lg:col-span-5 lg:self-end")}>
        {post.category?.name ?? "Journal"} · {post.readingMinutes} min read
      </p>
      <h3
        className={cn(
          "font-display font-semibold uppercase leading-[1.02] break-words",
          lg ? "text-[clamp(26px,3.4vw,52px)] lg:col-span-5" : "text-[22px] sm:text-[28px]",
          dark ? "text-white" : "text-carbon",
        )}
      >
        <Link href={`/journal/${post.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
          {post.title}
        </Link>
      </h3>
      <p className={cn("text-[15px] leading-relaxed", dark ? "text-ash" : "text-iron", lg && "text-[16px] sm:text-[17px] lg:col-span-5")}>{post.excerpt}</p>
      <div
        className={cn(
          "mt-auto border-t pt-3.5 font-mono text-[11px] uppercase tracking-[0.12em]",
          lg && "lg:col-span-5 lg:mt-4 lg:self-start",
          dark ? "border-graphite text-steel" : "border-[#ddd5c4] text-slate",
        )}
      >
        <p className="truncate">By {post.authorName}</p>
        <div className="mt-1.5 flex items-center justify-between gap-3">
          <time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
          <span className={cn("shrink-0 transition-colors", dark ? "text-white group-hover:text-gold" : "text-carbon")}>
            Read more <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
          </span>
        </div>
      </div>
    </article>
  );
}
