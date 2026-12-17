/**
 * FORM VALIDATION RULES (shared by the browser and the server).
 * EDIT HERE: required fields, length limits and error messages for the contact
 * form, newsletter, articles, categories and team members.
 */
import { z } from "zod";
import { fitnessGoals } from "@/content/site";

const trimmed = (max: number) => z.string().trim().max(max);

export const enquirySchema = z.object({
  name: trimmed(80).min(2, "Please enter your full name."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address, like name@example.com."),
  phone: trimmed(30)
    .refine((v) => v === "" || /^[+()\d\s-]{7,30}$/.test(v), "Enter a valid phone number, or leave it blank.")
    .optional()
    .transform((v) => v || undefined),
  goal: z.enum(fitnessGoals, { message: "Choose the goal that fits best." }),
  message: trimmed(2000).optional().transform((v) => v || undefined),
  // Honeypot: real visitors never fill this hidden field.
  company: z.string().max(0).optional(),
});
export type EnquiryInput = z.input<typeof enquirySchema>;

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
});

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const postSchema = z
  .object({
    id: z.string().optional(),
    title: trimmed(160).min(3, "Title needs at least 3 characters."),
    slug: trimmed(120).regex(SLUG_RE, "Use lowercase letters, numbers and hyphens only."),
    excerpt: trimmed(320).min(20, "Short description needs at least 20 characters."),
    contentJson: z.unknown(),
    contentText: z.string(),
    categoryId: z.string().optional().transform((v) => v || undefined),
    coverImageId: z.string().optional().transform((v) => v || undefined),
    authorName: trimmed(80).min(2, "Add an author name."),
    publishedAt: z.string().optional().transform((v) => v || undefined),
    seoTitle: trimmed(70).optional().transform((v) => v || undefined),
    seoDescription: trimmed(170).optional().transform((v) => v || undefined),
    featured: z.boolean().default(false),
    intent: z.enum(["draft", "publish", "schedule", "unpublish"]),
  })
  .superRefine((v, ctx) => {
    if (v.intent === "publish" || v.intent === "schedule") {
      if (v.contentText.trim().split(/\s+/).filter(Boolean).length < 30)
        ctx.addIssue({ code: "custom", path: ["content"], message: "Article content needs at least 30 words before publishing." });
      if (!v.categoryId) ctx.addIssue({ code: "custom", path: ["categoryId"], message: "Choose a category before publishing." });
      if (!v.coverImageId) ctx.addIssue({ code: "custom", path: ["coverImageId"], message: "Add a cover image before publishing." });
    }
    if (v.intent === "schedule") {
      const at = v.publishedAt ? new Date(v.publishedAt) : null;
      if (!at || Number.isNaN(at.getTime()) || at.getTime() <= Date.now())
        ctx.addIssue({ code: "custom", path: ["publishedAt"], message: "Pick a future date and time to schedule." });
    }
  });
export type PostInput = z.input<typeof postSchema>;

export const categorySchema = z.object({
  id: z.string().optional(),
  name: trimmed(60).min(2, "Name needs at least 2 characters."),
  slug: trimmed(60).regex(SLUG_RE, "Use lowercase letters, numbers and hyphens only."),
  description: trimmed(240).optional().transform((v) => v || undefined),
});

export const teamMemberSchema = z.object({
  name: trimmed(80).min(2, "Enter a name."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(10, "Password must be at least 10 characters.").max(128),
  role: z.enum(["OWNER", "EDITOR"]),
});

export type FieldErrors = Record<string, string>;

export function flattenErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
