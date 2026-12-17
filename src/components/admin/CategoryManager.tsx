"use client";

/**
 * Categories table and the add/edit category form.
 */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteCategory, saveCategory } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { useToast } from "@/components/admin/Toast";
import { FieldError, inputCls, labelCls } from "@/components/admin/ui";
import { slugify } from "@/lib/text";

type Cat = { id: string; name: string; slug: string; description: string | null; count: number };

export function CategoryManager({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const toast = useToast();
  const [editing, setEditing] = useState<Cat | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();

  const reset = () => { setEditing(null); setName(""); setSlug(""); setDescription(""); setErrors({}); };
  const edit = (c: Cat) => { setEditing(c); setName(c.name); setSlug(c.slug); setDescription(c.description ?? ""); setErrors({}); };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await saveCategory({ id: editing?.id, name, slug: slug || slugify(name), description });
      if (!r.ok) return setErrors(r.errors);
      toast(r.message ?? "Saved.");
      reset();
      router.refresh();
    });
  }

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1fr_380px]">
      <div className="relative overflow-x-auto border border-graphite">
        <table className="w-full min-w-[560px] text-left text-[14px]">
          <thead className="border-b border-graphite bg-carbon font-mono text-[11px] uppercase tracking-[0.14em] text-steel">
            <tr><th className="px-4 py-3 font-normal">Name</th><th className="px-4 py-3 font-normal">Slug</th><th className="px-4 py-3 font-normal">Articles</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody className="divide-y divide-graphite">
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3"><span className="font-medium">{c.name}</span>{c.description && <span className="block max-w-[380px] truncate text-[12px] text-steel">{c.description}</span>}</td>
                <td className="px-4 py-3 text-ash">{c.slug}</td>
                <td className="px-4 py-3 font-mono text-ash">{c.count}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => edit(c)} className="px-2 text-[13px] text-ash hover:text-gold">Edit</button>
                  <ConfirmButton danger confirmLabel="Delete" className="px-2 text-[13px] text-danger-soft" onConfirm={async () => {
                    const r = await deleteCategory(c.id);
                    if (r.ok) toast(r.message ?? "Deleted.");
                    router.refresh();
                  }}>Delete</ConfirmButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form onSubmit={submit} className="h-fit space-y-4 border border-graphite bg-carbon p-5" noValidate>
        <h2 className="label-mono text-steel">{editing ? `Edit “${editing.name}”` : "Add category"}</h2>
        <div>
          <label htmlFor="cat-name" className={labelCls}>Name</label>
          <input id="cat-name" value={name} onChange={(e) => { setName(e.target.value); if (!editing) setSlug(slugify(e.target.value)); }} className={inputCls} aria-invalid={!!errors.name || undefined} />
          <FieldError id="cat-name-err" msg={errors.name} />
        </div>
        <div>
          <label htmlFor="cat-slug" className={labelCls}>Slug</label>
          <input id="cat-slug" value={slug} onChange={(e) => setSlug(slugify(e.target.value))} className={inputCls} aria-invalid={!!errors.slug || undefined} />
          <FieldError id="cat-slug-err" msg={errors.slug} />
        </div>
        <div>
          <label htmlFor="cat-desc" className={labelCls}>Description (optional)</label>
          <textarea id="cat-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
        </div>
        <div className="flex gap-2">
          <button disabled={pending} className="bg-gold px-4 py-2.5 text-[14px] font-medium text-carbon">{editing ? "Save changes" : "Add category"}</button>
          {editing && <button type="button" onClick={reset} className="px-3 text-[14px] text-ash">Cancel</button>}
        </div>
      </form>
    </div>
  );
}
