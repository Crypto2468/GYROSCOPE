/**
 * EDIT POST (/admin/posts/<id>) — loads the article into the editor
 * (src/components/admin/PostEditor.tsx).
 */
import { notFound } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import type { AdminPost, Category } from "@/lib/api-types";
import { requireAdmin } from "@/lib/dal";
import { PostEditor } from "@/components/admin/PostEditor";

export const metadata = { title: "Edit post" };
export const instant = false;

export default async function EditPostPage(props: PageProps<"/admin/posts/[id]">) {
  const { token } = await requireAdmin();
  const { id } = await props.params;
  const [post, categories] = await Promise.all([
    api<AdminPost>(`/api/admin/posts/${id}`, { token }).catch((e) => {
      if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null;
      throw e;
    }),
    api<Category[]>("/api/categories"),
  ]);
  if (!post) notFound();
  return (
    <PostEditor
      key={post.id}
      categories={categories}
      post={{
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        category: post.category ?? "",
        authorName: post.authorName,
        seoTitle: post.seoTitle ?? "",
        seoDescription: post.seoDescription ?? "",
        status: post.status,
      }}
    />
  );
}
