"use client";

/**
 * Action buttons on each row of the Articles list (feature, edit, preview,
 * publish/unpublish, delete with confirmation).
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { deletePost, publishPost, setFeatured, unpublishPost } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { useToast } from "@/components/admin/Toast";
import { cn } from "@/lib/cn";

export function PostRowActions({ id, slug, state, featured }: { id: string; slug: string; state: "Draft" | "Published" | "Scheduled"; featured: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const run = async (fn: () => Promise<{ ok: boolean; message?: string; errors?: Record<string, string> }>) => {
    const r = await fn();
    if (r.ok) { if (r.message) toast(r.message); }
    else toast(r.errors?.form ?? "Something went wrong.", "error");
    router.refresh();
  };
  const link = "px-2 py-1 text-[13px] text-ash hover:text-volt";
  return (
    <div className="flex flex-wrap items-center justify-end gap-1">
      <button
        type="button"
        title={featured ? "Remove featured" : "Make featured"}
        aria-label={featured ? "Remove featured" : "Make featured"}
        aria-pressed={featured}
        onClick={() => run(() => setFeatured(id, !featured))}
        className={cn("p-1.5", featured ? "text-volt" : "text-steel hover:text-white")}
      >
        <Star size={15} fill={featured ? "currentColor" : "none"} />
      </button>
      <Link href={`/admin/posts/${id}`} className={link}>Edit</Link>
      {state === "Published" ? (
        <a href={`/journal/${slug}`} target="_blank" rel="noreferrer" className={link}>View</a>
      ) : (
        <Link href={`/admin/posts/${id}/preview`} className={link}>Preview</Link>
      )}
      {state === "Draft" ? (
        <button type="button" onClick={() => run(() => publishPost(id))} className={link}>Publish</button>
      ) : (
        <ConfirmButton className={link} confirmLabel="Unpublish" onConfirm={() => run(() => unpublishPost(id))}>Unpublish</ConfirmButton>
      )}
      <ConfirmButton className="px-2 py-1 text-[13px] text-danger-soft hover:text-danger" danger confirmLabel="Delete forever" onConfirm={() => run(() => deletePost(id))}>
        Delete
      </ConfirmButton>
    </div>
  );
}
