import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "OWNER" | "EDITOR";
};

/** Reads and verifies the session against the database. Null when signed out. */
export const getAdminUser = cache(async (): Promise<AdminUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const u = session.user as typeof session.user & { role?: string };
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role === "OWNER" ? "OWNER" : "EDITOR",
  };
});

/** Use in every admin page, server action and API route. */
export async function requireAdmin(): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function requireOwner(): Promise<AdminUser> {
  const user = await requireAdmin();
  if (user.role !== "OWNER") redirect("/admin");
  return user;
}

/** For route handlers: returns the user or null without redirecting. */
export async function getAdminForApi() {
  return getAdminUser();
}
