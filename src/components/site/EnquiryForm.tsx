"use client";

/**
 * CONSULTATION FORM (used on /get-started)
 * Fields: name, email, phone (optional), main goal, message (optional).
 * Validation runs on the server (rules in src/lib/validation.ts); errors show
 * under each field and a success message replaces the form.
 * EDIT HERE: field labels and placeholder text. The goal options come from
 * `fitnessGoals` in src/content/site.ts.
 */
import { useActionState, useEffect, useRef } from "react";
import { submitEnquiry, type FormState } from "@/app/actions/public";
import { fitnessGoals } from "@/content/site";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const initial: FormState = { status: "idle" };

export function EnquiryForm({ defaultGoal, defaultMessage }: { defaultGoal?: string; defaultMessage?: string }) {
  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const statusRef = useRef<HTMLDivElement>(null);
  const v = state.values ?? {};
  const err = state.errors ?? {};

  useEffect(() => {
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" data-testid="enquiry-success" className="border-l-2 border-gold py-2 pl-6 outline-none">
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
    "aria-describedby": err[name] ? `${name}-error` : undefined,
  });

  return (
    <form action={action} noValidate className="space-y-8" data-testid="enquiry-form">
      {state.status === "error" && (
        <div ref={statusRef} tabIndex={-1} role="alert" className="border-l-2 border-danger px-4 py-3 text-[15px] text-danger-soft outline-none">
          {state.message}
        </div>
      )}
      <div className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>Full name *</label>
          <input id="name" name="name" autoComplete="name" required defaultValue={v.name} className={field("name")} {...a("name")} />
          <FieldMsg name="name" err={err} />
        </div>
        <div>
          <label htmlFor="email" className={label}>Email *</label>
          <input id="email" name="email" type="email" autoComplete="email" required defaultValue={v.email} className={field("email")} {...a("email")} />
          <FieldMsg name="email" err={err} />
        </div>
        <div>
          <label htmlFor="phone" className={label}>Phone (optional)</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} className={field("phone")} {...a("phone")} />
          <FieldMsg name="phone" err={err} />
        </div>
        <div>
          <label htmlFor="goal" className={label}>Main goal *</label>
          <select id="goal" name="goal" required defaultValue={v.goal ?? defaultGoal ?? ""} className={field("goal")} {...a("goal")}>
            <option value="" disabled>Choose one</option>
            {fitnessGoals.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <FieldMsg name="goal" err={err} />
        </div>
      </div>
      <div>
        <label htmlFor="message" className={label}>Anything we should know? (optional)</label>
        <textarea id="message" name="message" rows={5} defaultValue={v.message ?? defaultMessage} placeholder="Training history, injuries, schedule, what you’ve tried before…" className={field("message")} {...a("message")} />
        <FieldMsg name="message" err={err} />
      </div>
      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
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

function FieldMsg({ name, err }: { name: string; err: Record<string, string> }) {
  return err[name] ? <p id={`${name}-error`} className="mt-2 text-[14px] text-danger-soft">{err[name]}</p> : null;
}
