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
import { SectionLabel } from "@/components/ui/SectionLabel";
import { getFeaturedPost, getPostsPage, getPublicCategories } from "@/lib/posts";

export const metadata: Metadata = {
  title: "The Journal",
  description: "Training, nutrition and lifestyle advice from Performance Elite coaches. Evidence-based, practical and clear.",
  alternates: { canonical: "/journal" },
};

export default function JournalPage(props: PageProps<"/journal">) {
  return (
    <>
      {/* ═════ JOURNAL HERO + FEATURED ARTICLE ═════ */}
      <section className="bg-carbon pb-20 pt-36 sm:pt-44">
        <div className="container-site">
          <SectionLabel tone="accent">The Journal</SectionLabel>
          <h1 className="display mt-7 text-[clamp(38px,11vw,170px)] leading-[0.86]">Field notes.</h1>
          <p className="mt-8 max-w-[560px] text-[17px] sm:text-[19px] leading-relaxed text-ash">
            Training, nutrition and lifestyle advice from our coaches. Evidence first, no fads.
          </p>
          <div className="mt-16">
            <Featured />
          </div>
        </div>
      </section>

      {/* ═════ ALL ARTICLES — category tabs, grid, pagination ═════ */}
      <section className="on-light bg-bone text-carbon" aria-label="All articles">
        <div className="container-site section-y">
          <Suspense fallback={<GridSkeleton />}>
            <JournalGrid searchParams={props.searchParams} />
          </Suspense>
        </div>
      </section>

      {/* ═════ NEWSLETTER SIGN-UP ═════ */}
      <section className="border-t border-graphite bg-charcoal" aria-labelledby="nl">
        <div className="container-site grid grid-cols-1 items-end gap-10 py-20 lg:grid-cols-2">
          <h2 id="nl" className="display text-[clamp(26px,4.4vw,68px)]">Get the Journal, once a fortnight.</h2>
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
    <div className="grid grid-cols-1 gap-10 border-t border-graphite pt-10 lg:grid-cols-12" data-testid="featured-article">
      <p className="label-mono text-gold lg:col-span-12">Featured</p>
      <div className="lg:col-span-12">
        <JournalCard post={post} size="lg" tone="dark" priority />
      </div>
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
        <p className="py-20 text-[16px] sm:text-[18px] text-iron">No articles yet. Check back soon.</p>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3" data-testid="journal-grid">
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
          <div className="aspect-[4/3] animate-pulse bg-fog" />
          <div className="h-4 w-1/3 bg-fog" />
          <div className="h-8 w-4/5 bg-fog" />
        </div>
      ))}
    </div>
  );
}
