"use client";

/**
 * NEWSLETTER SIGN-UP — email field + Subscribe. Saves to the `subscriber`
 * table (see subscribe() in src/app/actions/public.ts).
 */
import { useActionState, useId } from "react";
import { subscribe, type FormState } from "@/app/actions/public";
import { cn } from "@/lib/cn";

export function NewsletterForm({ className }: { className?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribe, { status: "idle" });
  // Unique per instance: this form appears in the footer and, on /journal, in the page body too.
  const uid = useId();
  const emailId = `${uid}-email`;
  const statusId = `${uid}-status`;
  return (
    <form action={action} className={cn("w-full", className)} noValidate>
      <div className="flex border-b border-steel focus-within:border-gold">
        <label htmlFor={emailId} className="sr-only">
          Email address
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email"
          aria-invalid={state.status === "error"}
          aria-describedby={statusId}
          className="w-0 min-w-0 flex-1 bg-transparent py-4 text-[16px] text-white placeholder:text-steel focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="label-mono py-4 pl-4 text-[12px] text-gold transition-colors hover:text-white disabled:opacity-50"
        >
          {pending ? "Sending…" : "Subscribe →"}
        </button>
      </div>
      <p
        id={statusId}
        role="status"
        className={cn("mt-3 min-h-5 text-[13px]", state.status === "error" ? "text-danger-soft" : "text-ash")}
      >
        {state.message && (
          <span key={state.message} className="enter inline-block">
            {state.message}
          </span>
        )}
      </p>
    </form>
  );
}
