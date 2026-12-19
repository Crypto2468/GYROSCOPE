/**
 * ARTICLE BODY — the article layout shared by the public page and the owner's
 * preview: breadcrumb, title, description, author/date/reading time, table of
 * contents (built from the article's headings), the content and share links.
 * The HTML is generated and sanitised by the backend.
 */
import Link from "next/link";
import { ShareLinks } from "@/components/site/ShareLinks";
import { formatDate, type Article } from "@/lib/posts";

export function ArticleBody({ post, url }: { post: Article; url: string }) {
  return (
    <article data-testid="article">
      <header className="pb-12 pt-36 sm:pt-44">
        <div className="container-site">
          <nav aria-label="Breadcrumb" className="enter text-[13px] text-steel">
            <Link href="/journal" className="transition-colors hover:text-gold">Journal</Link>
            {post.category && (
              <>
                <span aria-hidden className="mx-2">/</span>
                <Link href={`/journal/category/${post.category.slug}`} className="text-ash transition-colors hover:text-gold">
                  {post.category.name}
                </Link>
              </>
            )}
          </nav>
          <h1 className="enter t-h1 mt-6 max-w-[16em] break-words text-[clamp(34px,5.4vw,76px)] [--i:1]">{post.title}</h1>
          <p className="enter t-lead mt-6 [--i:2]">{post.excerpt}</p>
          <dl className="enter mt-9 [--i:3] flex flex-wrap gap-x-8 gap-y-2 text-[14px] text-steel">
            <div><dt className="sr-only">Author</dt><dd>By {post.authorName}</dd></div>
            {post.publishedAt && (
              <div><dt className="sr-only">Published</dt><dd><time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt, "long")}</time></dd></div>
            )}
            <div><dt className="sr-only">Reading time</dt><dd className="text-gold">{post.readingMinutes} min read</dd></div>
          </dl>
        </div>
      </header>

      <div className="container-site grid grid-cols-1 gap-x-16 gap-y-12 border-t rule pb-[clamp(72px,9vw,128px)] pt-[clamp(40px,5vw,72px)] lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-28">
            {post.toc.length > 1 && (
              <nav aria-label="On this page" className="border-t rule pt-4">
                <p className="text-[12px] uppercase tracking-[0.16em] text-steel">On this page</p>
                <ol className="mt-4 space-y-2.5 text-[14px] text-ash">
                  {post.toc.map((t) => (
                    <li key={t.id} className={t.level === 3 ? "pl-4 text-steel" : ""}>
                      <a href={`#${t.id}`} className="transition-colors hover:text-gold">{t.text}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>
        </aside>
        <div className="lg:col-span-7">
          <div className="prose-elite" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
          <div className="mt-16 flex flex-col gap-3 border-t rule pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] uppercase tracking-[0.16em] text-steel">Share this article</p>
            <ShareLinks url={url} title={post.title} />
          </div>
        </div>
      </div>
    </article>
  );
}
