/**
 * JOURNAL (BLOG) LISTING (/journal)
 * Featured article, category tabs and a paginated grid of articles (9 per page).
 * The newsletter sign-up is in the site footer. Posts are written and published in the admin
 * (/admin) and stored by the backend (backend/); nothing to edit here.
 * Only PUBLISHED posts appear.
 */
import type { Metadata } from "next";
import { Suspense } from "react";
import { JournalCard } from "@/components/site/JournalCard";
import { JournalNav } from "@/components/site/JournalNav";
import { Pagination } from "@/components/site/Pagination";
import { Reveal } from "@/components/ui/Reveal";
import { LoadError } from "@/components/site/LoadError";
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
          <p className="enter label-mono text-gold">The Journal</p>
          <h1 className="enter t-h1 mt-5 [--i:1]">
            Field <em>notes.</em>
          </h1>
          <p className="enter t-lead mt-6 [--i:2]">Training, nutrition and lifestyle advice from our coaches. Evidence first, no fads.</p>
          <div className="enter mt-[clamp(40px,5vw,72px)] [--i:3]">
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
    </>
  );
}

async function Featured() {
  const post = await getFeaturedPost().catch(() => null);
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
  const data = await Promise.all([getPostsPage({ page }), getPublicCategories()]).catch(() => null);
  if (!data) return <LoadError />;
  const [{ posts: all, pages }, categories] = data;
  // The newest article is already featured above; don't show it twice on the first page.
  const featured = page === 1 ? await getFeaturedPost().catch(() => null) : null;
  const posts = featured ? all.filter((p) => p.id !== featured.id) : all;
  return (
    <>
      <JournalNav categories={categories} />
      {all.length === 0 ? (
        <p className="t-body py-16" data-testid="empty-journal">No articles yet. Check back soon.</p>
      ) : posts.length === 0 ? null : (
        <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3" data-testid="journal-grid">
          {posts.map((p, n) => (
            <Reveal key={p.id} index={n % 3}>
              <JournalCard post={p} />
            </Reveal>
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
