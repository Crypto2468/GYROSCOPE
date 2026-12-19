/**
 * DATABASE ACCESS — two kinds of Supabase client, both using the public key:
 *   anon()        for visitors; Row Level Security lets it read published posts only.
 *   asUser(token) carries the signed-in owner's access token, so the database
 *                 itself decides what the owner may do (see supabase/migrations).
 * There is deliberately no service-role (secret) key anywhere in this backend.
 *
 * now() is "the database's current time", used to stamp publication dates.
 * The database only shows a post once `published_at <= now()` on ITS clock, so
 * stamping with this server's clock would hide a fresh post for as long as the
 * two clocks differ. now() learns the difference from the `Date` header of
 * Supabase's own responses, and stays a few seconds in the past to be safe.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Config } from "../config.js";

export type Db = {
  anon(): SupabaseClient;
  asUser(accessToken: string): SupabaseClient;
  /** The database's current time (minus a small safety margin). */
  now(): Date;
};

/** How far behind the estimated database time a publication date is stamped. Covers the header's 1-second resolution and network delay. */
export const CLOCK_SAFETY_MS = 3_000;

export function createDbClock() {
  let offsetMs = 0; // database time minus this server's time
  return {
    /** Learn the offset from a response's Date header (one-second resolution). */
    observe(dateHeader: string | null, sentAt: number, receivedAt: number) {
      const t = dateHeader ? Date.parse(dateHeader) : NaN;
      if (Number.isNaN(t)) return;
      // The header is truncated to whole seconds, so the true time is up to 1s later: aim for the middle.
      offsetMs = t + 500 - (sentAt + receivedAt) / 2;
    },
    now: () => new Date(Date.now() + offsetMs - CLOCK_SAFETY_MS),
    get offsetMs() {
      return offsetMs;
    },
  };
}

export function createDb(config: Pick<Config, "supabaseUrl" | "supabaseKey">): Db {
  const clock = createDbClock();
  const timedFetch: typeof fetch = async (input, init) => {
    const sentAt = Date.now();
    const res = await fetch(input, init);
    clock.observe(res.headers.get("date"), sentAt, Date.now());
    return res;
  };
  const base = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, global: { fetch: timedFetch } };
  const anon = createClient(config.supabaseUrl, config.supabaseKey, base);
  return {
    anon: () => anon,
    asUser: (token) =>
      createClient(config.supabaseUrl, config.supabaseKey, { ...base, global: { ...base.global, headers: { Authorization: `Bearer ${token}` } } }),
    now: clock.now,
  };
}
