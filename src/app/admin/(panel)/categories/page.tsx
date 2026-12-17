/**
 * CATEGORIES (/admin/categories) — add, rename or delete Journal categories.
 * Deleting a category keeps its articles (they become uncategorised).
 */
import { listCategories } from "@/lib/admin-data";
import { PageHeader } from "@/components/admin/ui";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const metadata = { title: "Categories" };
export const instant = false;

export default async function CategoriesPage() {
  const cats = await listCategories();
  return (
    <>
      <PageHeader title="Categories" description="Organise Journal articles. Deleting a category keeps its articles, uncategorised." />
      <div className="px-5 py-8 lg:px-10">
        <CategoryManager categories={cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description, count: c._count.posts }))} />
      </div>
    </>
  );
}
