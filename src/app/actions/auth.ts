"use server";

/**
 * ADMIN SIGN IN / SIGN OUT (server actions).
 * Signs in with Supabase Auth (email + password). The session lives in httpOnly
 * cookies managed by Supabase's SSR helper. After signing in we ask the backend
 * whether this account is the owner; any other account is signed straight back out.
 * There is no registration: the owner account is created in the Supabase dashboard.
 */
import { redirect } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { createClient } from "@/utils/supabase/server";

export type LoginState = { error?: string; email?: string };

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password.", email };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    return {
      error: error?.status === 429 ? "Too many attempts. Wait a minute and try again." : "Email or password is incorrect.",
      email,
    };
  }

  try {
    await api("/api/admin/me", { token: data.session.access_token });
  } catch (e) {
    await supabase.auth.signOut();
    return {
      error: e instanceof ApiError && e.status === 403 ? "This account is not authorised to manage the site." : "The site service is unavailable. Please try again shortly.",
      email,
    };
  }

  const next = String(formData.get("next") ?? "/admin");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
