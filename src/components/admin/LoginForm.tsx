"use client";

/**
 * ADMIN SIGN-IN FORM — sends email + password to Better Auth. Shows
 * "Email or password is incorrect" on failure and a wait message after too
 * many attempts (5 per minute). No credentials are stored in this code.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { buttonClass } from "@/components/ui/Button";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }
    setPending(true);
    setError(null);
    const { error } = await authClient.signIn.email({ email, password });
    if (error) {
      setPending(false);
      setError(error.status === 429 ? "Too many attempts. Wait a minute and try again." : "Email or password is incorrect.");
      return;
    }
    router.replace(next);
    router.refresh();
  }

  const field = "mt-2 w-full border border-graphite bg-charcoal px-4 py-3.5 text-[16px] text-white outline-none focus:border-volt";
  return (
    <form onSubmit={onSubmit} className="mt-10 space-y-6" noValidate>
      <div>
        <label htmlFor="email" className="label-mono text-steel">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={field} />
      </div>
      <div>
        <label htmlFor="password" className="label-mono text-steel">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={field} />
      </div>
      {error && (
        <p role="alert" data-testid="login-error" className="border-l-2 border-danger bg-danger/10 px-4 py-3 text-[14px] text-danger-soft">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className={buttonClass("primary", "lg", "w-full justify-center disabled:opacity-60")}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
