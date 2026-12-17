/**
 * JOURNAL (BLOG) LISTING (/journal)
 * Featured article, category tabs, a paginated grid of articles (9 per page)
 * and a newsletter sign-up. Everything is loaded live from the database, so
 * articles are managed in the admin (/admin/posts), not here.
 * Only PUBLISHED articles (and scheduled ones whose time has come) appear.
 */
import type { Metadata } from "next";
import { Suspense } from "react";
import { JournalCard } from "@/components/site/JournalCard";
import { JournalNav } from "@/components/site/JournalNav";
import { Pagination } from "@/components/site/Pagination";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { getFeaturedPost, getPostsPage, getPublicCategories } from "@/lib/posts";

export const metadata: Metadata = {
  title: "The Journal",
  description: "Training, nutrition and lifestyle advice from Performance Elite coaches. Evidence-based, practical and clear.",
  alternates: { canonical: "/journal" },
};

export default function JournalPage(props: PageProps<"/journal">) {
  return (
    <>
      {/* ═════ JOURNAL HEADING + FEATURED ARTICLE ═════ */}
      <section className="pb-[clamp(56px,7vw,96px)] pt-36 sm:pt-44">
        <div className="container-site">
          <p className="label-mono text-gold">The Journal</p>
          <h1 className="t-h1 mt-5">
            Field <em>notes.</em>
          </h1>
          <p className="t-lead mt-6">Training, nutrition and lifestyle advice from our coaches. Evidence first, no fads.</p>
          <div className="mt-[clamp(40px,5vw,72px)]">
            <Featured />
          </div>
        </div>
      </section>

      {/* ═════ ALL ARTICLES — category tabs, grid, pagination ═════ */}
      <section className="border-t rule" aria-label="All articles">
        <div className="container-site section-y">
          <Suspense fallback={<GridSkeleton />}>
            <JournalGrid searchParams={props.searchParams} />
          </Suspense>
        </div>
      </section>

      {/* ═════ NEWSLETTER SIGN-UP ═════ */}
      <section className="border-t rule bg-charcoal" aria-labelledby="nl">
        <div className="container-site grid grid-cols-1 items-end gap-x-16 gap-y-8 py-[clamp(56px,7vw,96px)] lg:grid-cols-2">
          <h2 id="nl" className="t-h2 max-w-[12em]">
            Get the Journal, <em>once a fortnight.</em>
          </h2>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}

async function Featured() {
  const post = await getFeaturedPost();
  if (!post) return null;
  return (
    <div data-testid="featured-article">
      <JournalCard post={post} size="lg" priority />
    </div>
  );
}

async function JournalGrid({ searchParams }: { searchParams: PageProps<"/journal">["searchParams"] }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const [{ posts, pages }, categories] = await Promise.all([getPostsPage({ page }), getPublicCategories()]);
  return (
    <>
      <JournalNav categories={categories} />
      {posts.length === 0 ? (
        <p className="t-body py-16">No articles yet. Check back soon.</p>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3" data-testid="journal-grid">
          {posts.map((p) => (
            <JournalCard key={p.id} post={p} />
          ))}
        </div>
      )}
      <Pagination page={page} pages={pages} base="/journal" />
    </>
  );
}

function GridSkeleton() {
  return (
    <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="space-y-4">
          <div className="aspect-[4/3] animate-pulse bg-charcoal" />
          <div className="h-4 w-1/3 bg-charcoal" />
          <div className="h-8 w-4/5 bg-charcoal" />
        </div>
      ))}
    </div>
  );
}
