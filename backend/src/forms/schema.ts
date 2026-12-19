/** VALIDATION for the public forms (contact enquiry and newsletter). */
import { z } from "zod";

const trimmed = (max: number) => z.string().trim().max(max);

export const enquirySchema = z.object({
  name: trimmed(80).min(2, "Please enter your full name."),
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email address, like name@example.com."),
  phone: trimmed(30)
    .refine((v) => v === "" || /^[+()\d\s-]{7,30}$/.test(v), "Enter a valid phone number, or leave it blank.")
    .optional()
    .transform((v) => v || null),
  goal: trimmed(100).min(1, "Choose the goal that fits best."),
  message: trimmed(2000)
    .optional()
    .transform((v) => v || null),
});

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email address."),
});
