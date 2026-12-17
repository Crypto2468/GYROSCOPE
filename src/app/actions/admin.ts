"use server";

/**
 * ADMIN SERVER ACTIONS — every change made in the admin goes through here:
 * articles (save draft, publish, schedule, unpublish, delete, feature),
 * categories, media, enquiries and team members.
 * SECURITY: each action first calls requireAdmin() / requireOwner(), which
 * checks the signed-in session against the database. After a change, the
 * public pages are refreshed with updateTag("posts") so edits appear at once.
 */
import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { hashPassword } from "better-auth/crypto";
import type { JSONContent } from "@tiptap/core";
import { db } from "@/lib/db";
import { requireAdmin, requireOwner } from "@/lib/dal";
import { renderArticleHtml } from "@/lib/render";
import { readingMinutes, textFromJson } from "@/lib/text";
import { removeImage } from "@/lib/storage";
import { categorySchema, flattenErrors, postSchema, teamMemberSchema, type FieldErrors, type PostInput } from "@/lib/validation";

export type ActionResult<T = object> = ({ ok: true; message?: string } & T) | { ok: false; errors: FieldErrors };

const fail = (form: string, extra: FieldErrors = {}): { ok: false; errors: FieldErrors } => ({ ok: false, errors: { form, ...extra } });

function refreshPublic(...slugs: (string | null | undefined)[]) {
  updateTag("posts");
  for (const s of new Set(slugs.filter(Boolean))) updateTag(`post:${s}`);
}

/* ───────────── Posts ───────────── */

export async function savePost(input: Omit<PostInput, "contentText">): Promise<ActionResult<{ id: string; slug: string; status: string }>> {
  const user = await requireAdmin();

  const json = input.contentJson as JSONContent | undefined;
  if (!json || typeof json !== "object" || json.type !== "doc") return fail("The article content could not be read.");
  const text = textFromJson(json);

  const parsed = postSchema.safeParse({ ...input, contentText: text });
  if (!parsed.success) {
    const errors = flattenErrors(parsed.error);
    console.warn("savePost validation", errors);
    return { ok: false, errors: { form: "Check the highlighted fields.", ...errors } };
  }
  const v = parsed.data;

  let html: string;
  try {
    html = renderArticleHtml(json);
  } catch (err) {
    console.error("renderArticleHtml failed", err);
    return fail("The article content contains something the editor can't save.");
  }

  const existing = v.id ? await db.post.findUnique({ where: { id: v.id }, select: { id: true, slug: true, publishedAt: true, status: true } }) : null;
  if (v.id && !existing) return fail("This article no longer exists.");

  const clash = await db.post.findFirst({ where: { slug: v.slug, ...(existing ? { id: { not: existing.id } } : {}) }, select: { id: true } });
  if (clash) return fail("Check the highlighted fields.", { slug: "Another article already uses this URL slug." });

  if (v.categoryId && !(await db.category.findUnique({ where: { id: v.categoryId }, select: { id: true } })))
    return fail("Check the highlighted fields.", { categoryId: "That category no longer exists." });
  if (v.coverImageId && !(await db.media.findUnique({ where: { id: v.coverImageId }, select: { id: true } })))
    return fail("Check the highlighted fields.", { coverImageId: "That image no longer exists." });

  const now = new Date();
  const chosen = v.publishedAt ? new Date(v.publishedAt) : null;
  const chosenValid = chosen && !Number.isNaN(chosen.getTime()) ? chosen : null;

  let status: "DRAFT" | "PUBLISHED" | "SCHEDULED";
  let publishedAt: Date | null;
  switch (v.intent) {
    case "publish":
      status = "PUBLISHED";
      publishedAt = chosenValid && chosenValid <= now ? chosenValid : existing?.status === "PUBLISHED" && existing.publishedAt ? existing.publishedAt : now;
      break;
    case "schedule":
      status = "SCHEDULED";
      publishedAt = chosenValid!;
      break;
    default:
      status = "DRAFT";
      publishedAt = chosenValid;
  }

  const data = {
    title: v.title,
    slug: v.slug,
    excerpt: v.excerpt,
    contentJson: json as object,
    contentHtml: html,
    categoryId: v.categoryId ?? null,
    coverImageId: v.coverImageId ?? null,
    authorName: v.authorName,
    seoTitle: v.seoTitle ?? null,
    seoDescription: v.seoDescription ?? null,
    featured: v.featured,
    readingMinutes: readingMinutes(text),
    status,
    publishedAt,
  };

  const post = await db.$transaction(async (tx) => {
    if (v.featured) await tx.post.updateMany({ where: { featured: true, ...(existing ? { id: { not: existing.id } } : {}) }, data: { featured: false } });
    return existing
      ? tx.post.update({ where: { id: existing.id }, data, select: { id: true, slug: true, status: true } })
      : tx.post.create({ data: { ...data, authorId: user.id }, select: { id: true, slug: true, status: true } });
  });

  refreshPublic(post.slug, existing?.slug);
  const message =
    v.intent === "publish" ? "Published. The article is live." : v.intent === "schedule" ? "Scheduled." : v.intent === "unpublish" ? "Unpublished. The article is now a draft and hidden from the site." : "Draft saved.";
  return { ok: true, id: post.id, slug: post.slug, status: post.status, message };
}

export async function deletePost(id: string): Promise<ActionResult> {
  await requireAdmin();
  const post = await db.post.findUnique({ where: { id }, select: { slug: true } });
  if (!post) return fail("This article no longer exists.");
  await db.post.delete({ where: { id } });
  refreshPublic(post.slug);
  return { ok: true, message: "Article deleted." };
}

export async function unpublishPost(id: string): Promise<ActionResult> {
  await requireAdmin();
  const post = await db.post.update({ where: { id }, data: { status: "DRAFT" }, select: { slug: true } }).catch(() => null);
  if (!post) return fail("This article no longer exists.");
  refreshPublic(post.slug);
  return { ok: true, message: "Unpublished." };
}

export async function publishPost(id: string): Promise<ActionResult> {
  await requireAdmin();
  const post = await db.post.findUnique({ where: { id }, select: { slug: true, categoryId: true, coverImageId: true, contentJson: true, publishedAt: true } });
  if (!post) return fail("This article no longer exists.");
  const words = textFromJson(post.contentJson as JSONContent).split(/\s+/).filter(Boolean).length;
  if (!post.categoryId || !post.coverImageId || words < 30)
    return fail("Open the article to finish it first: it needs a category, a cover image and at least 30 words.");
  const now = new Date();
  await db.post.update({ where: { id }, data: { status: "PUBLISHED", publishedAt: post.publishedAt && post.publishedAt <= now ? post.publishedAt : now } });
  refreshPublic(post.slug);
  return { ok: true, message: "Published." };
}

export async function setFeatured(id: string, featured: boolean): Promise<ActionResult> {
  await requireAdmin();
  await db.$transaction([
    ...(featured ? [db.post.updateMany({ where: { featured: true }, data: { featured: false } })] : []),
    db.post.update({ where: { id }, data: { featured } }),
  ]);
  refreshPublic();
  return { ok: true };
}

/* ───────────── Categories ───────────── */

export async function saveCategory(input: { id?: string; name: string; slug: string; description?: string }): Promise<ActionResult> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: flattenErrors(parsed.error) };
  const v = parsed.data;
  const clash = await db.category.findFirst({
    where: { OR: [{ slug: v.slug }, { name: { equals: v.name, mode: "insensitive" } }], ...(v.id ? { id: { not: v.id } } : {}) },
  });
  if (clash) return { ok: false, errors: { name: "A category with this name or slug already exists." } };
  if (v.id) await db.category.update({ where: { id: v.id }, data: { name: v.name, slug: v.slug, description: v.description ?? null } });
  else {
    const max = await db.category.aggregate({ _max: { sortOrder: true } });
    await db.category.create({ data: { name: v.name, slug: v.slug, description: v.description ?? null, sortOrder: (max._max.sortOrder ?? 0) + 1 } });
  }
  updateTag("categories");
  updateTag("posts");
  return { ok: true, message: v.id ? "Category updated." : "Category added." };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  await requireAdmin();
  await db.category.delete({ where: { id } }).catch(() => null);
  updateTag("categories");
  updateTag("posts");
  return { ok: true, message: "Category deleted. Its articles are now uncategorised." };
}

/* ───────────── Media ───────────── */

export async function listMediaForPicker() {
  await requireAdmin();
  return db.media.findMany({ orderBy: { createdAt: "desc" }, take: 120, select: { id: true, url: true, alt: true } });
}

export async function updateMediaAlt(id: string, alt: string): Promise<ActionResult> {
  await requireAdmin();
  await db.media.update({ where: { id }, data: { alt: alt.trim().slice(0, 200) } });
  updateTag("posts");
  return { ok: true, message: "Alt text saved." };
}

export async function deleteMedia(id: string): Promise<ActionResult> {
  await requireAdmin();
  const media = await db.media.findUnique({ where: { id }, select: { storageKey: true, _count: { select: { coverFor: true } } } });
  if (!media) return fail("This image no longer exists.");
  if (media._count.coverFor > 0) return fail("This image is a cover for an article. Change that article's cover first.");
  await db.media.delete({ where: { id } });
  await removeImage(media.storageKey);
  return { ok: true, message: "Image deleted." };
}

/* ───────────── Enquiries ───────────── */

export async function setEnquiryStatus(id: string, status: "NEW" | "CONTACTED" | "CLOSED"): Promise<ActionResult> {
  await requireAdmin();
  await db.enquiry.update({ where: { id }, data: { status } });
  return { ok: true };
}

export async function deleteEnquiry(id: string): Promise<ActionResult> {
  await requireAdmin();
  await db.enquiry.delete({ where: { id } }).catch(() => null);
  return { ok: true, message: "Enquiry deleted." };
}

/* ───────────── Team (owners only) ───────────── */

export async function createTeamMember(input: { name: string; email: string; password: string; role: "OWNER" | "EDITOR" }): Promise<ActionResult> {
  await requireOwner();
  const parsed = teamMemberSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: flattenErrors(parsed.error) };
  const v = parsed.data;
  if (await db.user.findUnique({ where: { email: v.email } })) return { ok: false, errors: { email: "An admin with this email already exists." } };
  const id = randomUUID();
  await db.user.create({
    data: {
      id,
      name: v.name,
      email: v.email,
      emailVerified: true,
      role: v.role,
      accounts: { create: { id: randomUUID(), accountId: id, providerId: "credential", password: await hashPassword(v.password) } },
    },
  });
  return { ok: true, message: `${v.name} can now sign in.` };
}

export async function removeTeamMember(id: string): Promise<ActionResult> {
  const me = await requireOwner();
  if (id === me.id) return fail("You can't remove your own account.");
  const target = await db.user.findUnique({ where: { id }, select: { role: true } });
  if (!target) return fail("This admin no longer exists.");
  if (target.role === "OWNER" && (await db.user.count({ where: { role: "OWNER" } })) <= 1) return fail("There must always be at least one owner.");
  await db.user.delete({ where: { id } });
  return { ok: true, message: "Admin removed and signed out." };
}
