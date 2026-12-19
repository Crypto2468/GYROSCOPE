import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { createClient } from "@/utils/supabase/server";

export type AdminUser = { id: string; email: string | null };
export type AdminSession = { user: AdminUser; token: string };

/**
 * The signed-in owner for this request, or null.
 * Reads the Supabase session from the cookie, then asks the backend to verify
 * the token and confirm this user is the owner. A valid Supabase login alone
 * is not enough.
 */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return null;
  try {
    const user = await api<AdminUser>("/api/admin/me", { token: session.access_token });
    return { user, token: session.access_token };
  } catch (e) {
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) return null;
    throw e;
  }
});

/** Use at the top of every admin page and server action. Redirects to the login page when not signed in. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
