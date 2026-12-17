"use client";

/**
 * IMAGE PICKER (admin) — pop-up used for the article cover and for images
 * inside the article. Tab 1 uploads a new image (with alt text); tab 2 picks
 * one from the media library. uploadImage() sends files to /api/admin/upload.
 */
import { useEffect, useRef, useState } from "react";
import { X, Upload } from "lucide-react";
import { listMediaForPicker } from "@/app/actions/admin";
import { inputCls, labelCls } from "@/components/admin/ui";
import { cn } from "@/lib/cn";

export type PickedImage = { id: string; url: string; alt: string };

export async function uploadImage(file: File, alt: string): Promise<PickedImage> {
  const fd = new FormData();
  fd.set("file", file);
  fd.set("alt", alt);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Upload failed.");
  return data as PickedImage;
}

/** Modal: upload a new image or pick one from the media library. */
export function ImagePicker({ open, onClose, onPick, title }: { open: boolean; onClose: () => void; onPick: (img: PickedImage) => void; title: string }) {
  const [tab, setTab] = useState<"upload" | "library">("upload");
  const [items, setItems] = useState<PickedImage[] | null>(null);
  const [alt, setAlt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && tab === "library" && items === null) listMediaForPicker().then(setItems);
  }, [open, tab, items]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    dialogRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;

  async function doUpload() {
    const file = fileRef.current?.files?.[0];
    if (!file) return setError("Choose an image file first.");
    setBusy(true);
    setError(null);
    try {
      const img = await uploadImage(file, alt);
      setItems(null);
      setAlt("");
      onPick(img);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="flex max-h-[85dvh] w-full max-w-3xl flex-col border border-graphite bg-carbon outline-none">
        <div className="flex items-center justify-between border-b border-graphite px-5 py-4">
          <h2 className="font-display text-[24px] font-extrabold uppercase">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close"><X /></button>
        </div>
        <div className="flex gap-1 border-b border-graphite px-5 py-2">
          {(["upload", "library"] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={cn("px-3 py-1.5 text-[13px]", tab === t ? "bg-graphite text-white" : "text-ash")}>
              {t === "upload" ? "Upload new" : "Media library"}
            </button>
          ))}
        </div>
        <div className="overflow-y-auto p-5">
          {tab === "upload" ? (
            <div className="space-y-4">
              <div>
                <label className={labelCls} htmlFor="picker-file">Image file (JPG, PNG, WebP or GIF, up to 5 MB)</label>
                <input ref={fileRef} id="picker-file" data-testid="picker-file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="block w-full text-[14px] text-ash file:mr-4 file:border-0 file:bg-graphite file:px-4 file:py-2 file:text-white" />
              </div>
              <div>
                <label className={labelCls} htmlFor="picker-alt">Alt text (describe the image for screen readers)</label>
                <input id="picker-alt" value={alt} onChange={(e) => setAlt(e.target.value)} className={inputCls} maxLength={200} />
              </div>
              {error && <p role="alert" className="text-[14px] text-danger-soft">{error}</p>}
              <button type="button" data-testid="picker-upload" onClick={doUpload} disabled={busy} className="inline-flex items-center gap-2 bg-volt px-4 py-2.5 text-[14px] font-medium text-carbon disabled:opacity-60">
                <Upload size={16} /> {busy ? "Uploading…" : "Upload and use"}
              </button>
            </div>
          ) : items === null ? (
            <p className="text-steel">Loading…</p>
          ) : items.length === 0 ? (
            <p className="text-steel">No images yet. Upload one first.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {items.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => onPick(m)} className="group block w-full text-left">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt={m.alt} className="aspect-[4/3] w-full bg-charcoal object-cover outline-2 outline-offset-2 group-hover:outline group-hover:outline-volt" />
                    <span className="mt-1 block truncate text-[12px] text-steel">{m.alt || "No alt text"}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
