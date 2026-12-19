/**
 * BLOG VALIDATION — every write to a post goes through this schema.
 * EDIT HERE: limits and error messages for posts.
 * (The database repeats the key limits as CHECK constraints, as a second line of defence.)
 */
import { z } from "zod";
import { categories } from "./categories.js";
import { textFromJson, wordCount } from "./text.js";
import type { DocNode } from "./types.js";

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const trimmed = (max: number) => z.string().trim().max(max);
const optional = (max: number) =>
  trimmed(max)
    .nullish()
    .transform((v) => v || null);

const docSchema = z.custom<DocNode>(
  (v) => typeof v === "object" && v !== null && !Array.isArray(v) && (v as DocNode).type === "doc",
  "Content must be an editor document.",
);

export const postInputSchema = z
  .object({
    title: trimmed(160).min(3, "Title needs at least 3 characters."),
    slug: trimmed(120).regex(SLUG_RE, "Use lowercase letters, numbers and hyphens only."),
    excerpt: trimmed(320).min(20, "Short description needs at least 20 characters."),
    content: docSchema,
    category: z
      .string()
      .nullish()
      .transform((v) => v || null)
      .refine((v) => v === null || categories.some((c) => c.slug === v), "Choose a valid category."),
    authorName: trimmed(80).min(2, "Add an author name."),
    seoTitle: optional(70),
    seoDescription: optional(170),
    intent: z.enum(["draft", "publish"]),
  })
  .superRefine((v, ctx) => {
    if (v.intent === "publish" && wordCount(textFromJson(v.content)) < 20) {
      ctx.addIssue({ code: "custom", path: ["content"], message: "Write at least 20 words before publishing." });
    }
  });

export type PostInput = z.input<typeof postInputSchema>;
export type ValidPost = z.output<typeof postInputSchema>;

export const statusInputSchema = z.object({ status: z.enum(["draft", "published"]) });

export type FieldErrors = Record<string, string>;

export function flattenErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
