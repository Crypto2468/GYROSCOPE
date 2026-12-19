/** Minimal shape of the editor's document JSON (TipTap / ProseMirror). */
export type DocNode = {
  type?: string;
  attrs?: Record<string, unknown>;
  content?: DocNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
};

export type PostStatus = "draft" | "published";

/** A post as the owner sees it in the admin. */
export type AdminPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: DocNode;
  category: string | null;
  authorName: string;
  status: PostStatus;
  seoTitle: string | null;
  seoDescription: string | null;
  readingMinutes: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

/** A row in the admin list (no content). */
export type AdminPostSummary = Pick<
  AdminPost,
  "id" | "title" | "slug" | "category" | "authorName" | "status" | "publishedAt" | "updatedAt" | "createdAt"
>;

/** What the public site shows on cards and lists. Dates are ISO strings (JSON). */
export type PostCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  publishedAt: string | null;
  readingMinutes: number;
  authorName: string;
  category: { name: string; slug: string } | null;
};

export type TocItem = { id: string; text: string; level: 2 | 3 };

/** A full article page (public, or an owner's preview). */
export type Article = PostCard & {
  contentHtml: string;
  toc: TocItem[];
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
  status: PostStatus;
};
