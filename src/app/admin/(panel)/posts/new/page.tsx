/**
 * NEW POST (/admin/posts/new) — opens the editor with an empty article.
 */
import { api } from "@/lib/api";
import type { Category } from "@/lib/api-types";
import { requireAdmin } from "@/lib/dal";
import { PostEditor } from "@/components/admin/PostEditor";

export const metadata = { title: "New post" };
export const instant = false;

export default async function NewPostPage() {
  await requireAdmin();
  const categories = await api<Category[]>("/api/categories");
  return (
    <PostEditor
      categories={categories}
      post={{ title: "", slug: "", excerpt: "", content: null, category: "", authorName: "Performance Elite Coaching", seoTitle: "", seoDescription: "", status: "draft" }}
    />
  );
}
