"use client";

/**
 * MEDIA LIBRARY GRID — drag-and-drop or click to upload images (JPG, PNG,
 * WebP, GIF up to 5 MB), edit alt text (saved when you leave the field), copy
 * an image's URL, or delete it.
 */
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Copy } from "lucide-react";
import { deleteMedia, updateMediaAlt } from "@/app/actions/admin";
import { uploadImage } from "@/components/admin/ImagePicker";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { useToast } from "@/components/admin/Toast";
import { inputCls } from "@/components/admin/ui";

type Item = { id: string; url: string; alt: string; width: number | null; height: number | null; sizeBytes: number; uses: number };

export function MediaGrid({ items }: { items: Item[] }) {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    let ok = 0;
    for (const f of Array.from(files)) {
      try { await uploadImage(f, ""); ok++; } catch (e) { toast(`${f.name}: ${e instanceof Error ? e.message : "failed"}`, "error"); }
    }
    setBusy(false);
    if (ok) toast(`${ok} image${ok > 1 ? "s" : ""} uploaded. Add alt text below.`);
    if (fileRef.current) fileRef.current.value = "";
    router.refresh();
  }

  return (
    <>
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-graphite bg-carbon px-6 py-10 text-center text-[14px] text-ash hover:border-volt hover:text-volt"
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}>
        <Upload size={20} />
        {busy ? "Uploading…" : "Drop images here or click to upload (JPG, PNG, WebP, GIF · max 5 MB)"}
        <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => onFiles(e.target.files)} data-testid="media-upload" />
      </label>
      {items.length === 0 ? (
        <p className="mt-10 text-steel">No images yet.</p>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {items.map((m) => (
            <li key={m.id} className="border border-graphite bg-carbon">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.alt} className="aspect-[4/3] w-full bg-charcoal object-cover" loading="lazy" />
              <div className="space-y-2 p-3">
                <input
                  defaultValue={m.alt}
                  placeholder="Alt text"
                  aria-label="Alt text"
                  className={`${inputCls} py-1.5`}
                  onBlur={async (e) => { if (e.target.value !== m.alt) { await updateMediaAlt(m.id, e.target.value); toast("Alt text saved."); } }}
                />
                <p className="font-mono text-[11px] text-steel">
                  {m.width && m.height ? `${m.width}×${m.height} · ` : ""}{m.sizeBytes ? `${Math.round(m.sizeBytes / 1024)} KB` : "Stock"}{m.uses ? ` · cover ×${m.uses}` : ""}
                </p>
                <div className="flex items-center justify-between text-[12px]">
                  <button type="button" className="inline-flex items-center gap-1 text-ash hover:text-volt" onClick={() => { navigator.clipboard?.writeText(new URL(m.url, location.origin).href); toast("Image URL copied."); }}>
                    <Copy size={13} /> URL
                  </button>
                  <ConfirmButton danger confirmLabel="Delete" className="text-danger-soft" onConfirm={async () => {
                    const r = await deleteMedia(m.id);
                    toast(r.ok ? r.message ?? "Deleted." : r.errors.form, r.ok ? "ok" : "error");
                    router.refresh();
                  }}>Delete</ConfirmButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
