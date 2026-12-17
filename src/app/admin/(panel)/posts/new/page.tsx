/**
 * NEW ARTICLE (/admin/posts/new) — opens the editor with an empty article.
 * The author defaults to the signed-in admin's name.
 */
import { listCategories } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/dal";
import { PostEditor } from "@/components/admin/PostEditor";

export const metadata = { title: "New article" };
export const instant = false;

export default async function NewPostPage() {
  const [user, categories] = await Promise.all([requireAdmin(), listCategories()]);
  return (
    <PostEditor
      categories={categories}
      post={{
        title: "",
        slug: "",
        excerpt: "",
        contentJson: null,
        categoryId: null,
        cover: null,
        authorName: user.name,
        publishedAt: null,
        seoTitle: null,
        seoDescription: null,
        featured: false,
        status: "DRAFT",
      }}
    />
  );
}
