/**
 * ADMIN ARTICLES LIST (/admin/posts)
 * Every article with its status, category, date and views. Filter by status,
 * category or title. Row actions: feature, edit, preview/view, publish or
 * unpublish, delete.
 */
import Link from "next/link";
import { listCategories, listPosts, displayStatus } from "@/lib/admin-data";
import { PageHeader, StatusPill, fmt, inputCls } from "@/components/admin/ui";
import { PostRowActions } from "@/components/admin/PostRowActions";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export const metadata = { title: "Articles" };
export const instant = false;

export default async function PostsPage(props: PageProps<"/admin/posts">) {
  const sp = await props.searchParams;
  const status = typeof sp.status === "string" ? sp.status : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : undefined;
  const [posts, categories] = await Promise.all([listPosts({ status, category, q }), listCategories()]);

  const tabs = [
    { key: undefined, label: "All" },
    { key: "published", label: "Published" },
    { key: "draft", label: "Drafts" },
    { key: "scheduled", label: "Scheduled" },
  ];
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { status, category, q, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/admin/posts?${s}` : "/admin/posts";
  };

  return (
    <>
      <PageHeader title="Articles" description="Create, edit, publish and remove Journal articles." actions={<Link href="/admin/posts/new" className={buttonClass("primary", "sm")}>New article</Link>} />
      <div className="px-5 py-6 lg:px-10">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <nav aria-label="Filter by status" className="flex flex-wrap gap-1">
            {tabs.map((t) => (
              <Link key={t.label} href={qs({ status: t.key })} aria-current={status === t.key ? "page" : undefined} className={cn("px-3.5 py-2 text-[13px]", status === t.key ? "bg-graphite text-white" : "text-ash hover:text-white")}>
                {t.label}
              </Link>
            ))}
          </nav>
          <form className="flex flex-wrap gap-2" action="/admin/posts">
            {status && <input type="hidden" name="status" value={status} />}
            <select name="category" defaultValue={category ?? ""} className={cn(inputCls, "w-auto")} aria-label="Category">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input name="q" defaultValue={q} placeholder="Search titles" className={cn(inputCls, "w-56")} aria-label="Search titles" />
            <button className={buttonClass("ghost", "sm")}>Filter</button>
          </form>
        </div>

        <div className="relative mt-6 overflow-x-auto border border-graphite">
          <table className="w-full min-w-[880px] text-left text-[14px]" data-testid="posts-table">
            <thead className="border-b border-graphite bg-carbon font-mono text-[11px] uppercase tracking-[0.14em] text-steel">
              <tr>
                <th className="px-4 py-3 font-normal">Title</th>
                <th className="px-4 py-3 font-normal">Status</th>
                <th className="px-4 py-3 font-normal">Category</th>
                <th className="px-4 py-3 font-normal">Publish date</th>
                <th className="px-4 py-3 font-normal">Views</th>
                <th className="px-4 py-3 text-right font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-graphite">
              {posts.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-steel">No articles match. <Link href="/admin/posts/new" className="text-gold">Write one</Link>.</td></tr>
              )}
              {posts.map((p) => {
                const st = displayStatus(p);
                return (
                  <tr key={p.id} data-testid="post-row" data-slug={p.slug} className="hover:bg-carbon/60">
                    <td className="max-w-[360px] px-4 py-3">
                      <Link href={`/admin/posts/${p.id}`} className="block truncate font-medium hover:text-gold">{p.title}</Link>
                      <span className="block truncate text-[12px] text-steel">/journal/{p.slug} · {p.authorName}</span>
                    </td>
                    <td className="px-4 py-3"><StatusPill status={st} /></td>
                    <td className="px-4 py-3 text-ash">{p.category?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-ash">{fmt(p.publishedAt, st === "Scheduled")}</td>
                    <td className="px-4 py-3 font-mono text-[13px] text-ash">{p.viewCount}</td>
                    <td className="px-4 py-3"><PostRowActions id={p.id} slug={p.slug} state={st} featured={p.featured} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
