/**
 * ADMIN HOME (/admin) — every blog post with its status and quick actions:
 * edit, view/publish/unpublish and delete. "New post" is in the top bar.
 */
import Link from "next/link";
import { api } from "@/lib/api";
import type { AdminPostSummary, Category } from "@/lib/api-types";
import { requireAdmin } from "@/lib/dal";
import { PageHeader, StatusPill, fmt } from "@/components/admin/ui";
import { PostRowActions } from "@/components/admin/PostRowActions";
import { cn } from "@/lib/cn";

export const metadata = { title: "Posts" };
export const instant = false;

export default async function AdminHome(props: PageProps<"/admin">) {
  const { token } = await requireAdmin();
  const sp = await props.searchParams;
  const filter = sp.status === "published" || sp.status === "draft" ? sp.status : undefined;

  const [all, categories] = await Promise.all([
    api<AdminPostSummary[]>("/api/admin/posts", { token }),
    api<Category[]>("/api/categories").catch(() => [] as Category[]),
  ]);
  const categoryName = (slug: string | null) => categories.find((c) => c.slug === slug)?.name ?? "—";
  const posts = filter ? all.filter((p) => p.status === filter) : all;
  const count = (s: "published" | "draft") => all.filter((p) => p.status === s).length;

  const tabs = [
    { key: undefined, label: `All (${all.length})` },
    { key: "published", label: `Published (${count("published")})` },
    { key: "draft", label: `Drafts (${count("draft")})` },
  ];

  return (
    <>
      <PageHeader title="Blog posts" description="Write, publish and manage the articles that appear in the Journal." />
      <div className="px-5 py-6 lg:px-10">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-1">
          {tabs.map((t) => (
            <Link
              key={t.label}
              href={t.key ? `/admin?status=${t.key}` : "/admin"}
              aria-current={filter === t.key ? "page" : undefined}
              className={cn("px-3.5 py-2 text-[13px]", filter === t.key ? "bg-graphite text-white" : "text-ash hover:text-white")}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <div className="relative mt-6 overflow-x-auto border border-graphite">
          <table className="w-full min-w-[760px] text-left text-[14px]" data-testid="posts-table">
            <thead className="border-b border-graphite bg-carbon font-mono text-[11px] uppercase tracking-[0.14em] text-steel">
              <tr>
                <th className="px-4 py-3 font-normal">Title</th>
                <th className="px-4 py-3 font-normal">Status</th>
                <th className="px-4 py-3 font-normal">Category</th>
                <th className="px-4 py-3 font-normal">Published</th>
                <th className="px-4 py-3 text-right font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-graphite">
              {posts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-steel" data-testid="empty-posts">
                    No posts here yet. <Link href="/admin/posts/new" className="text-gold">Write the first one</Link>.
                  </td>
                </tr>
              )}
              {posts.map((p) => (
                <tr key={p.id} data-testid="post-row" data-slug={p.slug} className="hover:bg-carbon/60">
                  <td className="max-w-[360px] px-4 py-3">
                    <Link href={`/admin/posts/${p.id}`} className="block truncate font-medium hover:text-gold">{p.title}</Link>
                    <span className="block truncate text-[12px] text-steel">/journal/{p.slug} · {p.authorName}</span>
                  </td>
                  <td className="px-4 py-3"><StatusPill status={p.status === "published" ? "Published" : "Draft"} /></td>
                  <td className="px-4 py-3 text-ash">{categoryName(p.category)}</td>
                  <td className="px-4 py-3 text-ash">{fmt(p.publishedAt)}</td>
                  <td className="px-4 py-3"><PostRowActions id={p.id} slug={p.slug} published={p.status === "published"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
