/**
 * OWNER AUTHENTICATION.
 * The website signs the owner in with Supabase Auth (email + password) and sends
 * the resulting access token to this API as `Authorization: Bearer <token>`.
 * For every admin request the backend:
 *   1. asks Supabase Auth to verify the token (signature, expiry, revocation), then
 *   2. asks the database `is_admin()`: is this user the single owner listed in
 *      public.admins? Any other signed-in user is refused with 403.
 * The database repeats the same check in its Row Level Security policies.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Db } from "../db/supabase.js";
import { forbidden, unauthorized } from "../http/errors.js";

export type Owner = { id: string; email: string | null; db: SupabaseClient };

export async function requireOwner(db: Db, token: string | null): Promise<Owner> {
  if (!token) throw unauthorized();

  const { data, error } = await db.anon().auth.getUser(token);
  if (error || !data.user) throw unauthorized("Your session has expired. Please sign in again.");

  const userDb = db.asUser(token);
  const { data: isOwner, error: rpcError } = await userDb.rpc("is_admin");
  if (rpcError) throw new Error(`is_admin check failed: ${rpcError.message}`);
  if (isOwner !== true) throw forbidden("This account is not authorised to manage the site.");

  return { id: data.user.id, email: data.user.email ?? null, db: userDb };
}
