"use client";

/**
 * CONSULTATION FORM (used on /get-started)
 * Fields: name, email, phone (optional), main goal, message (optional).
 * Validation runs on the server (rules in src/lib/validation.ts); errors show
 * under each field and a success message replaces the form.
 * Every field id is generated per form instance (useId), so labels and error
 * messages always bind to their own form even if a copy of the page is kept
 * (hidden) in the DOM by the router.
 * EDIT HERE: field labels and placeholder text. The goal options come from
 * `fitnessGoals` in src/content/site.ts.
 */
import { useActionState, useEffect, useId, useRef } from "react";
import { submitEnquiry, type FormState } from "@/app/actions/public";
import { fitnessGoals } from "@/content/site";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const initial: FormState = { status: "idle" };

export function EnquiryForm({ defaultGoal, defaultMessage }: { defaultGoal?: string; defaultMessage?: string }) {
  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const statusRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;
  const v = state.values ?? {};
  const err = state.errors ?? {};

  useEffect(() => {
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" data-testid="enquiry-success" className="enter border-l-2 border-gold py-2 pl-6 outline-none">
        <p className="label-mono text-gold">Request received</p>
        <p className="t-h2 mt-4">You’re <em>in.</em></p>
        <p className="t-body mt-4">{state.message}</p>
      </div>
    );
  }

  const field = (name: string) =>
    cn(
      "mt-1 w-full rounded-none border-0 border-b bg-transparent px-0 py-3.5 text-[16px] text-bone outline-none transition-colors placeholder:text-slate focus:border-gold focus-visible:outline-none [&>option]:bg-charcoal",
      err[name] ? "border-danger" : "border-bone/25",
    );
  const label = "text-[12px] font-medium uppercase tracking-[0.16em] text-steel";
  const a = (name: string) => ({
    "aria-invalid": Boolean(err[name]) || undefined,
    "aria-describedby": err[name] ? `${fid(name)}-error` : undefined,
  });

  return (
    <form action={action} noValidate className="space-y-8" data-testid="enquiry-form">
      {state.status === "error" && (
        <div ref={statusRef} tabIndex={-1} role="alert" className="enter border-l-2 border-danger px-4 py-3 text-[15px] text-danger-soft outline-none">
          {state.message}
        </div>
      )}
      <div className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
        <div>
          <label htmlFor={fid("name")} className={label}>Full name *</label>
          <input id={fid("name")} name="name" autoComplete="name" required defaultValue={v.name} className={field("name")} {...a("name")} />
          <FieldMsg id={fid("name")} name="name" err={err} />
        </div>
        <div>
          <label htmlFor={fid("email")} className={label}>Email *</label>
          <input id={fid("email")} name="email" type="email" autoComplete="email" required defaultValue={v.email} className={field("email")} {...a("email")} />
          <FieldMsg id={fid("email")} name="email" err={err} />
        </div>
        <div>
          <label htmlFor={fid("phone")} className={label}>Phone (optional)</label>
          <input id={fid("phone")} name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} className={field("phone")} {...a("phone")} />
          <FieldMsg id={fid("phone")} name="phone" err={err} />
        </div>
        <div>
          <label htmlFor={fid("goal")} className={label}>Main goal *</label>
          <select id={fid("goal")} name="goal" required defaultValue={v.goal ?? defaultGoal ?? ""} className={field("goal")} {...a("goal")}>
            <option value="" disabled>Choose one</option>
            {fitnessGoals.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <FieldMsg id={fid("goal")} name="goal" err={err} />
        </div>
      </div>
      <div>
        <label htmlFor={fid("message")} className={label}>Anything we should know? (optional)</label>
        <textarea id={fid("message")} name="message" rows={5} defaultValue={v.message ?? defaultMessage} placeholder="Training history, injuries, schedule, what you’ve tried before…" className={field("message")} {...a("message")} />
        <FieldMsg id={fid("message")} name="message" err={err} />
      </div>
      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label htmlFor={fid("company")}>Company</label>
        <input id={fid("company")} name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-col gap-5">
        <p className="order-last max-w-[380px] text-[13px] leading-relaxed text-steel">
          We use your details only to arrange your consultation. See our <a href="/privacy" className="underline transition-colors hover:text-gold">privacy notice</a>.
        </p>
        <button type="submit" disabled={pending} className={buttonClass("primary", "lg", "w-full justify-center whitespace-nowrap disabled:opacity-60 sm:w-fit")}>
          {pending ? "Sending…" : "Book my consultation"}
        </button>
      </div>
    </form>
  );
}

function FieldMsg({ id, name, err }: { id: string; name: string; err: Record<string, string> }) {
  return err[name] ? <p id={`${id}-error`} className="enter mt-2 text-[14px] text-danger-soft">{err[name]}</p> : null;
}

/** Non-interactive placeholder shown while the page's search params resolve. Has no inputs or ids, so there is only ever one real form. */
export function EnquiryFormSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading the consultation form" className="space-y-8">
      <div className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-[74px] animate-pulse border-b border-bone/25 bg-charcoal/60" />)}
      </div>
      <div className="h-[150px] animate-pulse border-b border-bone/25 bg-charcoal/60" />
      <div className="h-14 w-full animate-pulse bg-charcoal sm:w-64" />
    </div>
  );
}
