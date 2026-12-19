"use client";

/**
 * Action buttons on each row of the posts list: edit, view (live posts),
 * publish / unpublish, and delete (with a confirmation step).
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deletePost, publishPost, unpublishPost } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { useToast } from "@/components/admin/Toast";

export function PostRowActions({ id, slug, published }: { id: string; slug: string; published: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const run = async (fn: () => Promise<{ ok: boolean; message?: string; errors?: Record<string, string> }>) => {
    const r = await fn();
    if (r.ok) { if (r.message) toast(r.message); }
    else toast(r.errors?.form ?? "Something went wrong.", "error");
    router.refresh();
  };
  const link = "px-2 py-1 text-[13px] text-ash hover:text-gold";
  return (
    <div className="flex flex-wrap items-center justify-end gap-1">
      <Link href={`/admin/posts/${id}`} className={link}>Edit</Link>
      {published && <a href={`/journal/${slug}`} target="_blank" rel="noreferrer" className={link}>View</a>}
      {published ? (
        <ConfirmButton className={link} confirmLabel="Unpublish" onConfirm={() => run(() => unpublishPost(id))}>Unpublish</ConfirmButton>
      ) : (
        <button type="button" onClick={() => run(() => publishPost(id))} className={link}>Publish</button>
      )}
      <ConfirmButton className="px-2 py-1 text-[13px] text-danger-soft hover:text-danger" danger confirmLabel="Delete forever" onConfirm={() => run(() => deletePost(id))}>
        Delete
      </ConfirmButton>
    </div>
  );
}
