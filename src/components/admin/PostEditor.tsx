"use client";

/**
 * ARTICLE EDITOR (admin) — used for new and existing articles.
 * Main column: title, URL slug (auto-filled from the title), short
 * description, and the rich-text content (TipTap) with a toolbar for headings,
 * bold/italic/underline/strike, lists, quotes, dividers, links and images.
 * Side column: cover image, category, author, publication date (a future date
 * schedules the article), "featured", SEO title/description with a Google
 * preview, and delete.
 * Buttons: Save draft · Publish/Update · Schedule · Unpublish · Preview.
 * Everything is saved through savePost() in src/app/actions/admin.ts.
 */
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import Placeholder from "@tiptap/extension-placeholder";
import type { JSONContent } from "@tiptap/core";
import {
  Bold, Italic, Underline, Strikethrough, Heading2, Heading3, Pilcrow, List, ListOrdered, Quote, Minus,
  Link2, Link2Off, ImagePlus, Undo2, Redo2, ArrowLeft,
} from "lucide-react";
import { deletePost, savePost } from "@/app/actions/admin";
import { editorExtensions, slugify, textFromJson } from "@/lib/content";
import { ImagePicker, type PickedImage } from "@/components/admin/ImagePicker";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { FieldError, StatusPill, inputCls, labelCls } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { cn } from "@/lib/cn";

export type EditorPost = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  contentJson: JSONContent | null;
  categoryId: string | null;
  cover: PickedImage | null;
  authorName: string;
  publishedAt: string | null; // ISO
  seoTitle: string | null;
  seoDescription: string | null;
  featured: boolean;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED";
};

type Intent = "draft" | "publish" | "schedule" | "unpublish";

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}

export function PostEditor({ post, categories }: { post: EditorPost; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();

  const [id, setId] = useState(post.id);
  const [status, setStatus] = useState(post.status);
  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(post.id));
  const [excerpt, setExcerpt] = useState(post.excerpt);
  const [categoryId, setCategoryId] = useState(post.categoryId ?? "");
  const [cover, setCover] = useState<PickedImage | null>(post.cover);
  const [authorName, setAuthorName] = useState(post.authorName);
  const [publishedAt, setPublishedAt] = useState(toLocalInput(post.publishedAt));
  const [seoTitle, setSeoTitle] = useState(post.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(post.seoDescription ?? "");
  const [featured, setFeatured] = useState(post.featured);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [picker, setPicker] = useState<null | "cover" | "inline">(null);

  const editor = useEditor({
    extensions: [...editorExtensions(), Placeholder.configure({ placeholder: "Start writing the article…" })],
    content: post.contentJson ?? "",
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "prose-elite prose-admin min-h-[420px] px-6 py-6 outline-none", "aria-label": "Article content", "data-testid": "editor" },
    },
    onUpdate: () => setDirty(true),
  });

  const words = useEditorState({
    editor,
    selector: (s) => (s.editor ? textFromJson(s.editor.getJSON()).split(/\s+/).filter(Boolean).length : 0),
  }) ?? 0;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const mark = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setDirty(true); };

  const [mountedAt] = useState(() => Date.now());
  const isFuture = useMemo(() => Boolean(publishedAt) && new Date(publishedAt).getTime() > mountedAt, [publishedAt, mountedAt]);
  const live = status !== "DRAFT";

  const submit = useCallback(
    (intent: Intent, after?: (id: string) => void) => {
      if (!editor) return;
      start(async () => {
        const res = await savePost({
          id,
          title,
          slug,
          excerpt,
          // Plain-object copy: editor attrs are not plain objects and would not serialise.
          contentJson: JSON.parse(JSON.stringify(editor.getJSON())),
          categoryId,
          coverImageId: cover?.id,
          authorName,
          publishedAt: publishedAt ? new Date(publishedAt).toISOString() : undefined,
          seoTitle,
          seoDescription,
          featured,
          intent,
        });
        if (!res.ok) {
          setErrors(res.errors);
          toast(res.errors.form ?? "Check the highlighted fields.", "error");
          return;
        }
        setErrors({});
        setDirty(false);
        setStatus(res.status as EditorPost["status"]);
        toast(res.message ?? "Saved.");
        if (!id) {
          setId(res.id);
          router.replace(`/admin/posts/${res.id}`);
        } else router.refresh();
        after?.(res.id);
      });
    },
    [editor, id, title, slug, excerpt, categoryId, cover, authorName, publishedAt, seoTitle, seoDescription, featured, router, toast],
  );

  const e = (k: string) => ({ "aria-invalid": Boolean(errors[k]) || undefined, "aria-describedby": errors[k] ? `${k}-err` : undefined });
  const displayState = status === "DRAFT" ? "Draft" : status === "SCHEDULED" && isFuture ? "Scheduled" : "Published";

  return (
    <div className="pb-24">
      {/* Top bar */}
      <div className="sticky top-[61px] z-20 flex flex-wrap items-center gap-3 border-b border-graphite bg-carbon/95 px-5 py-3 backdrop-blur lg:top-0 lg:px-10">
        <Link href="/admin/posts" className="inline-flex items-center gap-1.5 text-[13px] text-ash hover:text-white"><ArrowLeft size={15} /> Articles</Link>
        <StatusPill status={displayState} />
        {dirty && <span className="text-[12px] text-steel">Unsaved changes</span>}
        <div className="ml-auto flex flex-wrap gap-2">
          {id && (
            <button type="button" disabled={pending} onClick={() => (dirty && status === "DRAFT" ? submit("draft", (pid) => window.open(`/admin/posts/${pid}/preview`, "_blank")) : window.open(`/admin/posts/${id}/preview`, "_blank"))} className="border border-graphite px-3.5 py-2 text-[13px] hover:border-steel">
              Preview
            </button>
          )}
          {live ? (
            <ConfirmButton testid="unpublish" className="border border-graphite px-3.5 py-2 text-[13px] hover:border-steel" confirmLabel="Unpublish" onConfirm={() => submit("unpublish")}>
              Unpublish
            </ConfirmButton>
          ) : (
            <button type="button" data-testid="save-draft" disabled={pending} onClick={() => submit("draft")} className="border border-graphite px-3.5 py-2 text-[13px] hover:border-steel">
              Save draft
            </button>
          )}
          {isFuture ? (
            <button type="button" data-testid="schedule" disabled={pending} onClick={() => submit("schedule")} className="bg-[#9dd5ff] px-4 py-2 text-[13px] font-medium text-carbon">
              {status === "SCHEDULED" ? "Update schedule" : "Schedule"}
            </button>
          ) : (
            <button type="button" data-testid="publish" disabled={pending} onClick={() => submit("publish")} className="bg-gold px-4 py-2 text-[13px] font-medium text-carbon hover:bg-gold-dim">
              {pending ? "Saving…" : live ? "Update" : "Publish"}
            </button>
          )}
        </div>
      </div>

      {errors.form && (
        <p role="alert" data-testid="form-error" className="mx-5 mt-5 border-l-2 border-danger bg-danger/10 px-4 py-3 text-[14px] text-danger-soft lg:mx-10">
          {errors.form}
          {errors.content && <> {errors.content}</>}
        </p>
      )}

      <div className="grid grid-cols-1 gap-8 px-5 py-8 lg:px-10 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Main column */}
        <div className="min-w-0 space-y-6">
          <div>
            <label htmlFor="title" className={labelCls}>Title</label>
            <input
              id="title"
              value={title}
              onChange={(ev) => { mark(setTitle)(ev.target.value); if (!slugTouched) setSlug(slugify(ev.target.value)); }}
              className={cn(inputCls, "font-display text-[32px] font-semibold uppercase leading-tight")}
              placeholder="Article title"
              {...e("title")}
            />
            <FieldError id="title-err" msg={errors.title} />
          </div>
          <div>
            <label htmlFor="slug" className={labelCls}>URL slug</label>
            <div className="flex items-center border border-graphite bg-charcoal focus-within:border-gold">
              <span className="pl-3.5 text-[14px] text-steel">/journal/</span>
              <input id="slug" value={slug} onChange={(ev) => { setSlugTouched(true); mark(setSlug)(slugify(ev.target.value)); }} className="w-full bg-transparent px-1 py-2.5 text-[16px] outline-none" {...e("slug")} />
            </div>
            <FieldError id="slug-err" msg={errors.slug} />
          </div>
          <div>
            <label htmlFor="excerpt" className={labelCls}>Short description <span className="normal-case tracking-normal">({excerpt.length}/320, shown on cards)</span></label>
            <textarea id="excerpt" rows={3} maxLength={320} value={excerpt} onChange={(ev) => mark(setExcerpt)(ev.target.value)} className={inputCls} {...e("excerpt")} />
            <FieldError id="excerpt-err" msg={errors.excerpt} />
          </div>

          <div>
            <p className={labelCls}>Content <span className="normal-case tracking-normal">({words} words · {Math.max(1, Math.round(words / 220))} min read)</span></p>
            <div className={cn("border bg-white text-carbon", errors.content ? "border-danger" : "border-graphite")}>
              <Toolbar editor={editor} onImage={() => setPicker("inline")} />
              <EditorContent editor={editor} />
            </div>
            <FieldError id="content-err" msg={errors.content} />
          </div>
        </div>

        {/* Side column */}
        <aside className="space-y-6">
          <section className="space-y-4 border border-graphite bg-carbon p-5">
            <h2 className="label-mono text-steel">Cover image</h2>
            {cover ? (
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover.url} alt={cover.alt} data-testid="cover-preview" className="aspect-[4/3] w-full bg-charcoal object-cover" />
                <div className="mt-2 flex gap-3 text-[13px]">
                  <button type="button" onClick={() => setPicker("cover")} className="text-ash hover:text-gold">Change</button>
                  <button type="button" onClick={() => { setCover(null); setDirty(true); }} className="text-danger-soft">Remove</button>
                </div>
              </div>
            ) : (
              <button type="button" data-testid="choose-cover" onClick={() => setPicker("cover")} className={cn("flex aspect-[4/3] w-full items-center justify-center border border-dashed text-[14px] text-ash hover:border-gold hover:text-gold", errors.coverImageId ? "border-danger" : "border-graphite")}>
                <ImagePlus size={18} className="mr-2" /> Upload or choose
              </button>
            )}
            <FieldError id="coverImageId-err" msg={errors.coverImageId} />
          </section>

          <section className="space-y-4 border border-graphite bg-carbon p-5">
            <h2 className="label-mono text-steel">Details</h2>
            <div>
              <label htmlFor="category" className={labelCls}>Category</label>
              <select id="category" value={categoryId} onChange={(ev) => mark(setCategoryId)(ev.target.value)} className={inputCls} {...e("categoryId")}>
                <option value="">Choose a category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <FieldError id="categoryId-err" msg={errors.categoryId} />
            </div>
            <div>
              <label htmlFor="author" className={labelCls}>Author</label>
              <input id="author" value={authorName} onChange={(ev) => mark(setAuthorName)(ev.target.value)} className={inputCls} {...e("authorName")} />
              <FieldError id="authorName-err" msg={errors.authorName} />
            </div>
            <div>
              <label htmlFor="publishedAt" className={labelCls}>Publication date</label>
              <input id="publishedAt" type="datetime-local" value={publishedAt} onChange={(ev) => mark(setPublishedAt)(ev.target.value)} className={cn(inputCls, "[color-scheme:dark]")} {...e("publishedAt")} />
              <p className="mt-1.5 text-[12px] text-steel">Leave empty to publish now. A future date schedules the article.</p>
              <FieldError id="publishedAt-err" msg={errors.publishedAt} />
            </div>
            <label className="flex items-center gap-2.5 text-[14px]">
              <input type="checkbox" checked={featured} onChange={(ev) => mark(setFeatured)(ev.target.checked)} className="h-4 w-4 accent-[#c8a45c]" />
              Feature at the top of the Journal
            </label>
          </section>

          <section className="space-y-4 border border-graphite bg-carbon p-5">
            <h2 className="label-mono text-steel">Search engines</h2>
            <div>
              <label htmlFor="seoTitle" className={labelCls}>SEO title <span className="normal-case tracking-normal">({seoTitle.length}/70)</span></label>
              <input id="seoTitle" maxLength={70} value={seoTitle} placeholder={title} onChange={(ev) => mark(setSeoTitle)(ev.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="seoDescription" className={labelCls}>Meta description <span className="normal-case tracking-normal">({seoDescription.length}/170)</span></label>
              <textarea id="seoDescription" rows={3} maxLength={170} value={seoDescription} placeholder={excerpt} onChange={(ev) => mark(setSeoDescription)(ev.target.value)} className={inputCls} />
            </div>
            <div className="border border-graphite bg-white p-3.5 text-carbon">
              <p className="truncate text-[12px] text-[#4d5156]">yourdomain.co.uk › journal › {slug || "…"}</p>
              <p className="truncate text-[17px] text-[#1a0dab]">{seoTitle || title || "Article title"} | Performance Elite</p>
              <p className="line-clamp-2 text-[13px] text-[#4d5156]">{seoDescription || excerpt || "Description shown in search results."}</p>
            </div>
          </section>

          {id && (
            <section className="border border-danger/40 p-5">
              <h2 className="label-mono text-danger-soft">Danger zone</h2>
              <p className="mt-2 text-[13px] text-steel">Deleting removes the article everywhere. This can’t be undone.</p>
              <div className="mt-3">
                <ConfirmButton
                  testid="delete-post"
                  danger
                  confirmLabel="Delete forever"
                  className="text-[13px] text-danger-soft underline"
                  onConfirm={async () => {
                    const r = await deletePost(id);
                    if (r.ok) { setDirty(false); toast("Article deleted."); router.replace("/admin/posts"); }
                  }}
                >
                  Delete article
                </ConfirmButton>
              </div>
            </section>
          )}
        </aside>
      </div>

      <ImagePicker
        open={picker !== null}
        title={picker === "cover" ? "Cover image" : "Insert image"}
        onClose={() => setPicker(null)}
        onPick={(img) => {
          if (picker === "cover") setCover(img);
          else editor?.chain().focus().setImage({ src: img.url, alt: img.alt }).run();
          setDirty(true);
          setPicker(null);
        }}
      />
    </div>
  );
}

function Toolbar({ editor, onImage }: { editor: Editor | null; onImage: () => void }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [href, setHref] = useState("");
  const state = useEditorState({
    editor,
    selector: ({ editor: ed }) =>
      ed
        ? {
            h2: ed.isActive("heading", { level: 2 }),
            h3: ed.isActive("heading", { level: 3 }),
            p: ed.isActive("paragraph"),
            bold: ed.isActive("bold"),
            italic: ed.isActive("italic"),
            underline: ed.isActive("underline"),
            strike: ed.isActive("strike"),
            ul: ed.isActive("bulletList"),
            ol: ed.isActive("orderedList"),
            quote: ed.isActive("blockquote"),
            link: ed.isActive("link"),
            undo: ed.can().undo(),
            redo: ed.can().redo(),
          }
        : null,
  });
  if (!editor || !state) return <div className="h-[46px] border-b border-[#ddd] bg-bone" />;
  const c = () => editor.chain().focus();

  function applyLink() {
    const url = href.trim();
    if (!url) c().extendMarkRange("link").unsetLink().run();
    else {
      const safe = /^(https?:\/\/|mailto:|\/)/i.test(url) ? url : `https://${url}`;
      c().extendMarkRange("link").setLink({ href: safe }).run();
    }
    setLinkOpen(false);
    setHref("");
  }

  return (
    <div className="sticky top-[118px] z-10 border-b border-[#ddd] bg-bone lg:top-[57px]">
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5" role="toolbar" aria-label="Formatting">
        <B label="Paragraph" on={state.p} run={() => c().setParagraph().run()}><Pilcrow size={16} /></B>
        <B label="Heading" on={state.h2} run={() => c().toggleHeading({ level: 2 }).run()}><Heading2 size={17} /></B>
        <B label="Subheading" on={state.h3} run={() => c().toggleHeading({ level: 3 }).run()}><Heading3 size={17} /></B>
        <Sep />
        <B label="Bold" on={state.bold} run={() => c().toggleBold().run()}><Bold size={16} /></B>
        <B label="Italic" on={state.italic} run={() => c().toggleItalic().run()}><Italic size={16} /></B>
        <B label="Underline" on={state.underline} run={() => c().toggleUnderline().run()}><Underline size={16} /></B>
        <B label="Strikethrough" on={state.strike} run={() => c().toggleStrike().run()}><Strikethrough size={16} /></B>
        <Sep />
        <B label="Bulleted list" on={state.ul} run={() => c().toggleBulletList().run()}><List size={17} /></B>
        <B label="Numbered list" on={state.ol} run={() => c().toggleOrderedList().run()}><ListOrdered size={17} /></B>
        <B label="Quote" on={state.quote} run={() => c().toggleBlockquote().run()}><Quote size={16} /></B>
        <B label="Divider" run={() => c().setHorizontalRule().run()}><Minus size={16} /></B>
        <Sep />
        <B label="Link" on={state.link} run={() => { setHref(editor.getAttributes("link").href ?? ""); setLinkOpen((o) => !o); }}><Link2 size={16} /></B>
        {state.link && <B label="Remove link" run={() => c().extendMarkRange("link").unsetLink().run()}><Link2Off size={16} /></B>}
        <B label="Insert image" run={onImage}><ImagePlus size={16} /></B>
        <Sep />
        <B label="Undo" disabled={!state.undo} run={() => c().undo().run()}><Undo2 size={16} /></B>
        <B label="Redo" disabled={!state.redo} run={() => c().redo().run()}><Redo2 size={16} /></B>
      </div>
      {linkOpen && (
        <div className="flex gap-2 border-t border-[#ddd] px-3 py-2">
          <input
            autoFocus
            value={href}
            onChange={(ev) => setHref(ev.target.value)}
            onKeyDown={(ev) => { if (ev.key === "Enter") { ev.preventDefault(); applyLink(); } if (ev.key === "Escape") setLinkOpen(false); }}
            placeholder="https://… or /programmes"
            aria-label="Link address"
            className="flex-1 border border-[#ccc] bg-white px-2.5 py-1.5 text-[16px] outline-none focus:border-carbon"
          />
          <button type="button" onClick={applyLink} className="bg-carbon px-3 text-[13px] text-white">Apply</button>
        </div>
      )}
    </div>
  );
}

function B({ on, label, run, children, disabled }: { on?: boolean; label: string; run: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={on} disabled={disabled} onMouseDown={(ev) => ev.preventDefault()} onClick={run} className={cn("flex h-8 w-8 items-center justify-center disabled:opacity-30", on ? "bg-carbon text-gold" : "text-iron hover:bg-fog")}>
      {children}
    </button>
  );
}

function Sep() {
  return <span className="mx-1 h-5 w-px bg-[#d6cdb9]" aria-hidden />;
}
