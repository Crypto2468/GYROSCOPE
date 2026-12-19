/**
 * Shapes returned by the backend API (see backend/src/blog/types.ts).
 * Kept here, not imported from the backend, so the website and the API can be
 * deployed and versioned separately. Dates arrive as ISO strings.
 */
export type PostStatus = "draft" | "published";

export type DocNode = {
  type?: string;
  attrs?: Record<string, unknown>;
  content?: DocNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
};

export type PostCardJson = {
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

export type ArticleJson = PostCardJson & {
  contentHtml: string;
  toc: TocItem[];
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
  status: PostStatus;
};

export type AdminPostSummary = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  authorName: string;
  status: PostStatus;
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
};

export type AdminPost = AdminPostSummary & {
  excerpt: string;
  content: DocNode;
  seoTitle: string | null;
  seoDescription: string | null;
  readingMinutes: number;
};

export type Category = { name: string; slug: string; description: string; count: number };

/** Body for creating or updating a post. */
export type PostPayload = {
  title: string;
  slug: string;
  excerpt: string;
  content: DocNode;
  category: string | null;
  authorName: string;
  seoTitle: string | null;
  seoDescription: string | null;
  intent: "draft" | "publish";
};
