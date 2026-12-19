"use server";

/**
 * PUBLIC FORM ACTIONS (run on the server)
 * - submitEnquiry: the Get Started form. A hidden "company" field catches bots;
 *   everything else (validation, rate limiting, saving) is done by the backend.
 * - subscribe: the newsletter form.
 * EDIT HERE: the thank-you and error messages shown to visitors.
 */
import { ApiError, api } from "@/lib/api";
import { clientKey } from "@/lib/client-ip";
import type { FieldErrors } from "@/lib/validation";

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
  // Honeypot filled: pretend success, store nothing.
  if (raw.company) return { status: "success", message: "Thanks. We’ll be in touch shortly." };

  try {
    const { name, email, phone, goal, message } = raw;
    await api("/api/enquiries", { method: "POST", body: { name, email, phone, goal, message }, clientIp: await clientKey() });
  } catch (e) {
    if (e instanceof ApiError && e.fieldErrors) return { status: "error", message: "Please check the highlighted fields.", errors: e.fieldErrors, values: raw };
    if (e instanceof ApiError && e.status === 429) return { status: "error", message: e.message, values: raw };
    console.error("Enquiry failed", e);
    return { status: "error", message: "Something went wrong on our side. Please try again, or email us directly.", values: raw };
  }
  const first = raw.name.trim().split(" ")[0];
  return {
    status: "success",
    message: `Thanks, ${first}. A coach will contact you within one working day to book your free consultation.`,
  };
}

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    await api("/api/subscribers", { method: "POST", body: { email: String(formData.get("email") ?? "") }, clientIp: await clientKey() });
  } catch (e) {
    if (e instanceof ApiError && (e.fieldErrors?.email || e.status === 429)) return { status: "error", message: e.fieldErrors?.email ?? e.message };
    console.error("Subscribe failed", e);
    return { status: "error", message: "Something went wrong. Please try again." };
  }
  return { status: "success", message: "You’re on the list. Training notes arrive once a fortnight." };
}
