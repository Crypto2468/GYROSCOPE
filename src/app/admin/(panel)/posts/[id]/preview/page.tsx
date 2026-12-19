/**
 * PREVIEW (/admin/posts/<id>/preview) — shows a draft (or live post) exactly as
 * visitors will see it. Only the signed-in owner can open it; the backend
 * renders the content.
 */
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/site/ArticleBody";
import { ApiError, api } from "@/lib/api";
import type { ArticleJson } from "@/lib/api-types";
import { requireAdmin } from "@/lib/dal";

export const metadata = { title: "Preview", robots: { index: false, follow: false } };
export const instant = false;

export default async function PreviewPage(props: PageProps<"/admin/posts/[id]/preview">) {
  const { token } = await requireAdmin();
  const { id } = await props.params;
  const a = await api<ArticleJson>(`/api/admin/posts/${id}/preview`, { token }).catch((e) => {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null;
    throw e;
  });
  if (!a) notFound();
  const post = { ...a, publishedAt: a.publishedAt ? new Date(a.publishedAt) : null, updatedAt: new Date(a.updatedAt) };
  return (
    <div className="bg-carbon">
      <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-4 border-b border-gold/40 bg-carbon px-5 py-3 text-[13px] text-bone">
        <span>
          <strong className="text-gold">Preview</strong> · {a.status === "published" ? "This post is live." : "Draft: only you can see this."}
        </span>
        <a href={`/admin/posts/${id}`} className="text-ash hover:text-gold">← Back to editor</a>
      </div>
      <ArticleBody post={post} url={`/journal/${a.slug}`} />
    </div>
  );
}
