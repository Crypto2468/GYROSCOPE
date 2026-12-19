"use client";

/**
 * ADMIN SIGN-IN FORM — posts the email and password to the signIn server
 * action (src/app/actions/auth.ts). Shows an error message on failure;
 * on success the action redirects to the admin area.
 */
import { useActionState, useId } from "react";
import { signIn, type LoginState } from "@/app/actions/auth";
import { buttonClass } from "@/components/ui/Button";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  const uid = useId();
  const field = "mt-2 w-full border border-graphite bg-charcoal px-4 py-3.5 text-[16px] text-white outline-none focus:border-gold";
  return (
    <form action={action} className="mt-10 space-y-6">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor={`${uid}-email`} className="label-mono text-steel">Email</label>
        <input id={`${uid}-email`} name="email" type="email" autoComplete="username" defaultValue={state.email} required className={field} />
      </div>
      <div>
        <label htmlFor={`${uid}-password`} className="label-mono text-steel">Password</label>
        <input id={`${uid}-password`} name="password" type="password" autoComplete="current-password" required className={field} />
      </div>
      {state.error && (
        <p role="alert" data-testid="login-error" className="border-l-2 border-danger bg-danger/10 px-4 py-3 text-[14px] text-danger-soft">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={buttonClass("primary", "lg", "w-full justify-center disabled:opacity-60")}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
