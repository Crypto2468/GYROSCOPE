/**
 * JOURNAL CATEGORY PAGE (/journal/category/<slug>)
 * Same grid as the Journal, filtered to one category. The category list is in
 * backend/blog/categories.ts.
 */
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { JournalCard } from "@/components/site/JournalCard";
import { Reveal } from "@/components/ui/Reveal";
import { JournalNav } from "@/components/site/JournalNav";
import { Pagination } from "@/components/site/Pagination";
import { LoadError } from "@/components/site/LoadError";
import { getPostsPage, getPublicCategories } from "@/lib/posts";

export async function generateMetadata(props: PageProps<"/journal/category/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const cat = (await getPublicCategories().catch(() => [])).find((c) => c.slug === slug);
  if (!cat) return {};
  return {
    title: `${cat.name} articles`,
    description: cat.description ?? `${cat.name} articles from the Performance Elite Journal.`,
    alternates: { canonical: `/journal/category/${cat.slug}` },
  };
}

export default async function CategoryPage(props: PageProps<"/journal/category/[slug]">) {
  const { slug } = await props.params;
  const categories = await getPublicCategories().catch(() => null);
  if (!categories) {
    return (
      <section className="pb-24 pt-36 sm:pt-44">
        <div className="container-site"><LoadError /></div>
      </section>
    );
  }
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) notFound();
  return (
    <>
      {/* ═════ CATEGORY HEADING ═════ */}
      <section className="pb-[clamp(40px,5vw,72px)] pt-36 sm:pt-44">
        <div className="container-site">
          <p className="enter label-mono text-gold">The Journal</p>
          <h1 className="enter t-h1 mt-5 [--i:1]">{cat.name}</h1>
          {cat.description && <p className="enter t-lead mt-6 [--i:2]">{cat.description}</p>}
        </div>
      </section>
      {/* ═════ ARTICLES IN THIS CATEGORY ═════ */}
      <section className="border-t rule">
        <div className="container-site section-y">
          <JournalNav categories={categories} active={cat.slug} />
          <Suspense fallback={<div className="mt-12 h-96 animate-pulse bg-charcoal" />}>
            <CategoryGrid slug={cat.slug} searchParams={props.searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}

async function CategoryGrid({
  slug,
  searchParams,
}: {
  slug: string;
  searchParams: PageProps<"/journal/category/[slug]">["searchParams"];
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const data = await getPostsPage({ page, categorySlug: slug }).catch(() => null);
  if (!data) return <LoadError />;
  const { posts, pages } = data;
  if (posts.length === 0) return <p className="t-body py-16">No articles in this category yet.</p>;
  return (
    <>
      <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p, n) => (
          <Reveal key={p.id} index={n % 3}>
            <JournalCard post={p} />
          </Reveal>
        ))}
      </div>
      <Pagination page={page} pages={pages} base={`/journal/category/${slug}`} />
    </>
  );
}

// Unknown categories must resolve to a real 404 before streaming, so the route blocks.
export const instant = false;
