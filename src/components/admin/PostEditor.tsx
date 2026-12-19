"use client";

/**
 * ARTICLE EDITOR (admin) — used for new and existing posts.
 * Main column: title, URL slug (auto-filled from the title), short
 * description and the rich-text content (TipTap, free and open source) with a
 * toolbar for headings, bold/italic/underline/strike, lists, quotes, dividers and links.
 * Side column: category, author, search-engine title/description (with a Google
 * preview) and delete. Blogs are text-only: there are no images.
 * Buttons: Save draft · Preview · Publish / Update · Unpublish.
 * Saving goes through savePost() in src/app/actions/admin.ts, which calls the backend API.
 */
import { useCallback, useEffect, useId, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold, Italic, Underline, Strikethrough, Heading2, Heading3, Pilcrow, List, ListOrdered, Quote, Minus,
  Link2, Link2Off, Undo2, Redo2, ArrowLeft,
} from "lucide-react";
import { deletePost, savePost } from "@/app/actions/admin";
import type { DocNode, PostStatus } from "@/lib/api-types";
import { editorExtensions, slugify, textFromJson } from "@/lib/content";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { FieldError, StatusPill, inputCls, labelCls } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { cn } from "@/lib/cn";

export type EditorPost = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: DocNode | null;
  category: string;
  authorName: string;
  seoTitle: string;
  seoDescription: string;
  status: PostStatus;
};

const countWords = (ed: Editor) => textFromJson(ed.getJSON() as DocNode).split(/\s+/).filter(Boolean).length;

export function PostEditor({ post, categories }: { post: EditorPost; categories: { slug: string; name: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;

  const [id, setId] = useState(post.id);
  const [status, setStatus] = useState(post.status);
  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(post.id));
  const [excerpt, setExcerpt] = useState(post.excerpt);
  const [category, setCategory] = useState(post.category);
  const [authorName, setAuthorName] = useState(post.authorName);
  const [seoTitle, setSeoTitle] = useState(post.seoTitle);
  const [seoDescription, setSeoDescription] = useState(post.seoDescription);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [words, setWords] = useState(0);

  const editor = useEditor({
    extensions: [...editorExtensions(), Placeholder.configure({ placeholder: "Start writing the article…" })],
    content: post.content ?? "",
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "prose-elite prose-admin min-h-[420px] px-6 py-6 outline-none", "aria-label": "Article content", "data-testid": "editor" },
    },
    // Count on creation too: an existing article's content is loaded without a transaction.
    onCreate: ({ editor: ed }) => setWords(countWords(ed)),
    onUpdate: ({ editor: ed }) => {
      setDirty(true);
      setWords(countWords(ed));
    },
  });

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const mark = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setDirty(true); };
  const live = status === "published";

  const submit = useCallback(
    (intent: "draft" | "publish", after?: (id: string) => void) => {
      if (!editor) return;
      start(async () => {
        const res = await savePost(id, {
          title,
          slug,
          excerpt,
          // Plain-object copy: editor attrs are not plain objects and would not serialise.
          content: JSON.parse(JSON.stringify(editor.getJSON())),
          category: category || null,
          authorName,
          seoTitle: seoTitle || null,
          seoDescription: seoDescription || null,
          intent,
        });
        if (!res.ok) {
          setErrors(res.errors);
          toast(res.errors.form ?? "Check the highlighted fields.", "error");
          return;
        }
        setErrors({});
        setDirty(false);
        // Publishing a draft says "published"; saving changes to an already-live article says "updated".
        toast(intent === "publish" && live ? "Article updated." : res.message);
        setStatus(res.status);
        if (!id) {
          // First save of a new article: keep this editor (cursor, undo history, one instance)
          // and just point the address bar at the saved article. A router navigation would
          // mount a second editor and keep this one hidden in the page.
          setId(res.id);
          window.history.replaceState(null, "", `/admin/posts/${res.id}`);
        } else router.refresh();
        after?.(res.id);
      });
    },
    [editor, id, live, title, slug, excerpt, category, authorName, seoTitle, seoDescription, router, toast],
  );

  const openPreview = (pid: string) => window.open(`/admin/posts/${pid}/preview`, "_blank");
  const e = (k: string) => ({ "aria-invalid": Boolean(errors[k]) || undefined, "aria-describedby": errors[k] ? fid(`${k}-err`) : undefined });

  return (
    <div className="pb-24">
      {/* Top bar */}
      <div className="sticky top-[60px] z-20 flex flex-wrap items-center gap-3 border-b border-graphite bg-carbon/95 px-5 py-3 backdrop-blur lg:px-10">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-[13px] text-ash hover:text-white"><ArrowLeft size={15} /> All posts</Link>
        <StatusPill status={live ? "Published" : "Draft"} />
        {dirty && <span className="text-[12px] text-steel">Unsaved changes</span>}
        <div className="ml-auto flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="preview"
            disabled={pending}
            onClick={() => (id && !dirty ? openPreview(id) : live ? toast("Save your changes first, then preview.", "error") : submit("draft", openPreview))}
            className="border border-graphite px-3.5 py-2 text-[13px] hover:border-steel"
          >
            Preview
          </button>
          {live ? (
            <ConfirmButton testid="unpublish" className="border border-graphite px-3.5 py-2 text-[13px] hover:border-steel" confirmLabel="Unpublish" onConfirm={() => submit("draft")}>
              Unpublish
            </ConfirmButton>
          ) : (
            <button type="button" data-testid="save-draft" disabled={pending} onClick={() => submit("draft")} className="border border-graphite px-3.5 py-2 text-[13px] hover:border-steel">
              Save draft
            </button>
          )}
          <button type="button" data-testid="publish" disabled={pending} onClick={() => submit("publish")} className="bg-gold px-4 py-2 text-[13px] font-medium text-carbon hover:bg-gold-dim disabled:opacity-60">
            {pending ? "Saving…" : live ? "Update" : "Publish"}
          </button>
        </div>
      </div>

      {errors.form && (
        <p role="alert" data-testid="form-error" className="mx-5 mt-5 border-l-2 border-danger bg-danger/10 px-4 py-3 text-[14px] text-danger-soft lg:mx-10">
          {errors.form}
        </p>
      )}

      <div className="grid grid-cols-1 gap-8 px-5 py-8 lg:px-10 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main column */}
        <div className="min-w-0 space-y-6">
          <div>
            <label htmlFor={fid("title")} className={labelCls}>Title</label>
            <input
              id={fid("title")}
              value={title}
              onChange={(ev) => { mark(setTitle)(ev.target.value); if (!slugTouched) setSlug(slugify(ev.target.value)); }}
              className={cn(inputCls, "font-display text-[32px] font-semibold uppercase leading-tight")}
              placeholder="Article title"
              {...e("title")}
            />
            <FieldError id={fid("title-err")} msg={errors.title} />
          </div>
          <div>
            <label htmlFor={fid("slug")} className={labelCls}>URL slug</label>
            <div className="flex items-center border border-graphite bg-charcoal focus-within:border-gold">
              <span className="pl-3.5 text-[14px] text-steel">/journal/</span>
              <input id={fid("slug")} value={slug} onChange={(ev) => { setSlugTouched(true); mark(setSlug)(slugify(ev.target.value)); }} className="w-full bg-transparent px-1 py-2.5 text-[16px] outline-none" {...e("slug")} />
            </div>
            <FieldError id={fid("slug-err")} msg={errors.slug} />
          </div>
          <div>
            <label htmlFor={fid("excerpt")} className={labelCls}>Short description <span className="normal-case tracking-normal">({excerpt.length}/320, shown on cards)</span></label>
            <textarea id={fid("excerpt")} rows={3} maxLength={320} value={excerpt} onChange={(ev) => mark(setExcerpt)(ev.target.value)} className={inputCls} {...e("excerpt")} />
            <FieldError id={fid("excerpt-err")} msg={errors.excerpt} />
          </div>

          <div>
            <p className={labelCls}>Content <span className="normal-case tracking-normal">({words} words · {Math.max(1, Math.round(words / 220))} min read)</span></p>
            <div className={cn("border bg-white text-carbon", errors.content ? "border-danger" : "border-graphite")}>
              <Toolbar editor={editor} />
              <EditorContent editor={editor} />
            </div>
            <FieldError id={fid("content-err")} msg={errors.content} />
          </div>
        </div>

        {/* Side column */}
        <aside className="space-y-6">
          <section className="space-y-4 border border-graphite bg-carbon p-5">
            <h2 className="label-mono text-steel">Details</h2>
            <div>
              <label htmlFor={fid("category")} className={labelCls}>Category</label>
              <select id={fid("category")} value={category} onChange={(ev) => mark(setCategory)(ev.target.value)} className={inputCls} {...e("category")}>
                <option value="">No category</option>
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
              <FieldError id={fid("category-err")} msg={errors.category} />
            </div>
            <div>
              <label htmlFor={fid("author")} className={labelCls}>Author</label>
              <input id={fid("author")} value={authorName} onChange={(ev) => mark(setAuthorName)(ev.target.value)} className={inputCls} {...e("authorName")} />
              <FieldError id={fid("authorName-err")} msg={errors.authorName} />
            </div>
          </section>

          <section className="space-y-4 border border-graphite bg-carbon p-5">
            <h2 className="label-mono text-steel">Search engines</h2>
            <div>
              <label htmlFor={fid("seoTitle")} className={labelCls}>SEO title <span className="normal-case tracking-normal">({seoTitle.length}/70)</span></label>
              <input id={fid("seoTitle")} maxLength={70} value={seoTitle} placeholder={title} onChange={(ev) => mark(setSeoTitle)(ev.target.value)} className={inputCls} {...e("seoTitle")} />
              <FieldError id={fid("seoTitle-err")} msg={errors.seoTitle} />
            </div>
            <div>
              <label htmlFor={fid("seoDescription")} className={labelCls}>Meta description <span className="normal-case tracking-normal">({seoDescription.length}/170)</span></label>
              <textarea id={fid("seoDescription")} rows={3} maxLength={170} value={seoDescription} placeholder={excerpt} onChange={(ev) => mark(setSeoDescription)(ev.target.value)} className={inputCls} {...e("seoDescription")} />
              <FieldError id={fid("seoDescription-err")} msg={errors.seoDescription} />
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
                    if (r.ok) { setDirty(false); toast("Article deleted."); router.replace("/admin"); }
                    else toast(r.errors.form ?? "Could not delete.", "error");
                  }}
                >
                  Delete article
                </ConfirmButton>
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor | null }) {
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
    <div className="sticky top-[121px] z-10 border-b border-[#ddd] bg-bone">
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
