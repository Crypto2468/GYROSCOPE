import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostForEdit, displayStatus } from "@/lib/admin-data";
import { formatDate } from "@/lib/posts";

export const metadata = { title: "Preview" };
export const instant = false;

/** Renders any article, including drafts, for signed-in admins only. Never cached, never indexed. */
export default async function PreviewPage(props: PageProps<"/admin/posts/[id]/preview">) {
  const { id } = await props.params;
  const post = await getPostForEdit(id);
  if (!post) notFound();
  const state = displayStatus(post);
  return (
    <div className="on-light bg-bone text-carbon">
      <div className="sticky top-[61px] z-20 flex items-center gap-4 bg-gold px-5 py-2.5 text-[13px] font-medium lg:top-0 lg:px-10" data-testid="preview-banner">
        Preview · {state} · Only admins can see this page.
        <Link href={`/admin/posts/${post.id}`} className="ml-auto underline">Back to editor</Link>
      </div>
      <header className="bg-carbon px-5 pb-12 pt-14 text-white lg:px-10">
        <p className="label-mono text-gold">{post.category?.name ?? "Uncategorised"}</p>
        <h1 className="display mt-6 max-w-[1000px] text-[clamp(40px,5.5vw,88px)] leading-[0.9]">{post.title || "Untitled"}</h1>
        <p className="mt-6 max-w-[680px] text-[18px] text-ash">{post.excerpt}</p>
        <p className="mt-8 font-mono text-[12px] uppercase tracking-[0.14em] text-steel">
          By {post.authorName} · {post.publishedAt ? formatDate(post.publishedAt, "long") : "Not yet published"} · {post.readingMinutes} min read
        </p>
      </header>
      {post.coverImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.coverImage.url} alt={post.coverImage.alt} className="aspect-[16/7] w-full object-cover" />
      )}
      <div className="mx-auto max-w-[760px] px-5 py-14">
        <div className="prose-elite" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
      </div>
    </div>
  );
}
