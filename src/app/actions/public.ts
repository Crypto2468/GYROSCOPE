"use server";

/**
 * PUBLIC FORM ACTIONS (run on the server)
 * - submitEnquiry: the Get Started form. Validates, blocks bots (hidden
 *   "company" field) and floods (5 per 10 minutes per visitor), then saves the
 *   enquiry so it appears in /admin/enquiries.
 * - subscribe: the newsletter form. Saves the email to the `subscriber` table.
 * EDIT HERE: the thank-you and error messages shown to visitors.
 */
import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { enquirySchema, flattenErrors, subscribeSchema, type FieldErrors } from "@/lib/validation";

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: FieldErrors;
  values?: Record<string, string>;
};

export async function submitEnquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(
    ["name", "email", "phone", "goal", "message", "company"].map((k) => [k, String(formData.get(k) ?? "")]),
  );
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", message: "Please check the highlighted fields.", errors: flattenErrors(parsed.error), values: raw };
  }
  // Honeypot filled: pretend success, store nothing.
  if (parsed.data.company) return { status: "success", message: "Thanks. We’ll be in touch shortly." };

  if (!(await rateLimit("enquiry", 5, 10 * 60_000))) {
    return { status: "error", message: "Too many submissions from this connection. Please try again in a few minutes.", values: raw };
  }

  try {
    const { name, email, phone, goal, message } = parsed.data;
    await db.enquiry.create({ data: { name, email, phone, goal, message } });
    updateTag("enquiries");
  } catch (e) {
    console.error("Enquiry save failed", e);
    return { status: "error", message: "Something went wrong on our side. Please try again, or email us directly.", values: raw };
  }
  const first = parsed.data.name.split(" ")[0];
  return {
    status: "success",
    message: `Thanks, ${first}. A coach will contact you within one working day to book your free consultation.`,
  };
}

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = subscribeSchema.safeParse({ email: String(formData.get("email") ?? "") });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  if (!(await rateLimit("subscribe", 5, 10 * 60_000))) {
    return { status: "error", message: "Too many attempts. Please try again later." };
  }
  try {
    await db.subscriber.upsert({ where: { email: parsed.data.email }, create: { email: parsed.data.email }, update: {} });
  } catch (e) {
    console.error("Subscribe failed", e);
    return { status: "error", message: "Something went wrong. Please try again." };
  }
  return { status: "success", message: "You’re on the list. Training notes arrive once a fortnight." };
}
