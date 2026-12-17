/**
 * JOURNAL ARTICLE PAGE (/journal/<slug>)
 * Shows one published article: title, author, date, reading time, cover,
 * table of contents (built from the article's headings), content, share links,
 * related articles and a call to action. Also adds SEO data (title, description,
 * social image, Article structured data) and counts a view.
 * Drafts and unpublished articles show the "Page not found" page instead.
 * Content is written in the admin editor, not in this file.
 */
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/site/CtaBand";
import { JournalCard } from "@/components/site/JournalCard";
import { ShareLinks } from "@/components/site/ShareLinks";
import { ViewTracker } from "@/components/site/ViewTracker";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { extractToc } from "@/lib/render";
import { formatDate, getPublicPost, getRelatedPosts, getSitemapPosts } from "@/lib/posts";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateStaticParams() {
  const posts = await getSitemapPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPublicPost(slug);
  if (!post) return { title: "Article not found", robots: { index: false } };
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  return {
    title,
    description,
    alternates: { canonical: `/journal/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [post.authorName],
      images: post.coverImage ? [{ url: post.coverImage.url, alt: post.coverImage.alt ?? "" }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ArticlePage(props: PageProps<"/journal/[slug]">) {
  const { slug } = await props.params;
  const post = await getPublicPost(slug);
  if (!post) notFound();

  const toc = extractToc(post.contentHtml);
  const related = await getRelatedPosts(post.categoryId, post.id);
  const url = `${SITE}/journal/${post.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    image: post.coverImage?.url,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Organization", name: post.authorName },
    publisher: { "@type": "Organization", name: "Chris Labrooy | Performance Elite" },
    mainEntityOfPage: url,
  };

  return (
    <>
      <ViewTracker slug={post.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <article className="on-light bg-bone text-carbon" data-testid="article">
        <header className="bg-carbon pb-14 pt-36 text-white sm:pt-44">
          <div className="container-site">
            <nav aria-label="Breadcrumb" className="label-mono text-steel">
              <Link href="/journal" className="hover:text-white">Journal</Link>
              {post.category && (
                <>
                  {" / "}
                  <Link href={`/journal/category/${post.category.slug}`} className="text-gold hover:text-white">
                    {post.category.name}
                  </Link>
                </>
              )}
            </nav>
            <h1 className="display mt-8 max-w-[1100px] break-words text-[clamp(26px,6.6vw,104px)] leading-[0.9]">{post.title}</h1>
            <p className="mt-8 max-w-[700px] text-[17px] sm:text-[19px] leading-relaxed text-ash">{post.excerpt}</p>
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-3 border-t border-graphite pt-6 font-mono text-[12px] uppercase tracking-[0.14em]">
              <div><dt className="sr-only">Author</dt><dd>By {post.authorName}</dd></div>
              <div><dt className="sr-only">Published</dt><dd><time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt, "long")}</time></dd></div>
              <div><dt className="sr-only">Reading time</dt><dd className="text-gold">{post.readingMinutes} min read</dd></div>
            </dl>
          </div>
        </header>

        {post.coverImage && (
          <div className="bg-carbon">
            <div className="container-site">
              <div className="relative aspect-[16/8] overflow-hidden bg-charcoal">
                <Image src={post.coverImage.url} alt={post.coverImage.alt ?? ""} fill priority sizes="(min-width:1440px) 1360px, 100vw" className="object-cover" />
              </div>
            </div>
            <div className="h-16 bg-bone" />
          </div>
        )}

        <div className="container-site grid grid-cols-1 gap-12 pb-24 pt-10 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              {toc.length > 1 && (
                <nav aria-label="On this page" className="border-t border-carbon pt-4">
                  <p className="label-mono text-slate">On this page</p>
                  <ol className="mt-4 space-y-2.5 text-[14px]">
                    {toc.map((t) => (
                      <li key={t.id} className={t.level === 3 ? "pl-4 text-slate" : ""}>
                        <a href={`#${t.id}`} className="hover:underline">{t.text}</a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
            </div>
          </aside>
          <div className="lg:col-span-7">
            <div className="prose-elite" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
            <div className="mt-16 flex flex-col gap-5 border-t border-carbon pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="label-mono text-slate">Share this article</p>
              <ShareLinks url={url} title={post.title} />
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        /* ═════ RELATED ARTICLES ═════ */
        <section className="on-light border-t border-fog bg-bone text-carbon" aria-labelledby="related">
          <div className="container-site section-y">
            <SectionLabel tone="dark">Keep reading</SectionLabel>
            <h2 id="related" className="display mt-5 text-[clamp(26px,4.4vw,68px)] text-carbon">Related articles</h2>
            <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => <JournalCard key={p.id} post={p} />)}
            </div>
          </div>
        </section>
      )}
      <CtaBand title="Put it into practice." />
    </>
  );
}

// Detail pages are prerendered from generateStaticParams; unknown slugs
// must resolve to a real 404 before streaming, so the route blocks.
export const instant = false;
