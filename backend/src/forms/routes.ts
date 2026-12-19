import { tooMany, unprocessable } from "../http/errors.js";
import type { Route } from "../http/router.js";
import { flattenErrors } from "../blog/schema.js";
import type { RateLimiter } from "../lib/rate-limit.js";
import { enquirySchema, subscribeSchema } from "./schema.js";
import type { FormsStore } from "./store.js";

/**
 * Public forms. Validated and rate-limited here, then written by the restricted
 * forms_writer database role. Visitors can't write to these tables any other way,
 * and nobody but the owner can read them (in the Supabase dashboard).
 */
export function formRoutes(forms: FormsStore, limiter: RateLimiter): Route[] {
  return [
    {
      method: "POST",
      path: "/api/enquiries",
      async handler(ctx) {
        if (!limiter.allow(`enquiry:${ctx.clientKey}`, 5, 10 * 60_000)) throw tooMany("Too many submissions from this connection. Please try again in a few minutes.");
        const parsed = enquirySchema.safeParse(await ctx.json());
        if (!parsed.success) throw unprocessable(flattenErrors(parsed.error));
        await forms.addEnquiry(parsed.data);
        return { status: 201, body: { ok: true } };
      },
    },
    {
      method: "POST",
      path: "/api/subscribers",
      async handler(ctx) {
        if (!limiter.allow(`subscribe:${ctx.clientKey}`, 5, 10 * 60_000)) throw tooMany("Too many attempts. Please try again later.");
        const parsed = subscribeSchema.safeParse(await ctx.json());
        if (!parsed.success) throw unprocessable(flattenErrors(parsed.error));
        await forms.addSubscriber(parsed.data.email);
        return { status: 201, body: { ok: true } };
      },
    },
  ];
}
