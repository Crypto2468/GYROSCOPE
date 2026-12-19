/**
 * JOURNAL ARTICLE PAGE (/journal/<slug>)
 * Shows one published article (layout in components/site/ArticleBody.tsx), plus
 * related articles and a call to action, and adds SEO data (title, description,
 * canonical URL, Article structured data). Content comes from the backend API,
 * so publishing, editing or unpublishing in the admin shows up without a redeploy.
 * Drafts and unpublished articles show the "Page not found" page instead; if the
 * backend can't be reached an error page is shown.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/site/ArticleBody";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/site/CtaBand";
import { JournalCard } from "@/components/site/JournalCard";
import { getPublicPost, getRelatedPosts, type PostCard } from "@/lib/posts";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata(props: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPublicPost(slug).catch(() => null);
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
    },
    twitter: { card: "summary", title, description },
  };
}

export default async function ArticlePage(props: PageProps<"/journal/[slug]">) {
  const { slug } = await props.params;
  const post = await getPublicPost(slug);
  if (!post) notFound();

  const related: PostCard[] = await getRelatedPosts(post.slug).catch(() => []);
  const url = `${SITE}/journal/${post.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Organization", name: post.authorName },
    publisher: { "@type": "Organization", name: "Chris Labrooy | Performance Elite" },
    mainEntityOfPage: url,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ArticleBody post={post} url={url} />

      {related.length > 0 && (
        /* ═════ RELATED ARTICLES ═════ */
        <section className="border-t rule bg-charcoal" aria-labelledby="related">
          <div className="container-site section-y">
            <h2 id="related" className="t-h2">
              Keep <em>reading.</em>
            </h2>
            <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, n) => (
                <Reveal key={p.id} index={n}>
                  <JournalCard post={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBand title="Put it into practice." />
    </>
  );
}

// Articles are fetched on demand (and cached for a few minutes), so a slug that
// isn't published must resolve to a real 404 before streaming: the route blocks.
export const instant = false;
