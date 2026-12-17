/**
 * EDIT ARTICLE (/admin/posts/<id>) — loads the article into the editor
 * (src/components/admin/PostEditor.tsx).
 */
import { notFound } from "next/navigation";
import type { JSONContent } from "@tiptap/core";
import { getPostForEdit, listCategories } from "@/lib/admin-data";
import { PostEditor } from "@/components/admin/PostEditor";

export const metadata = { title: "Edit article" };
export const instant = false;

export default async function EditPostPage(props: PageProps<"/admin/posts/[id]">) {
  const { id } = await props.params;
  const [post, categories] = await Promise.all([getPostForEdit(id), listCategories()]);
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
        contentJson: post.contentJson as JSONContent,
        categoryId: post.categoryId,
        cover: post.coverImage,
        authorName: post.authorName,
        publishedAt: post.publishedAt?.toISOString() ?? null,
        seoTitle: post.seoTitle,
        seoDescription: post.seoDescription,
        featured: post.featured,
        status: post.status,
      }}
    />
  );
}
