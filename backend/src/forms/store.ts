/**
 * FORMS STORE — the only code that writes contact enquiries and newsletter sign-ups.
 *
 * It connects to Postgres directly as the restricted `forms_writer` role
 * (see supabase/migrations). That role can INSERT into two tables and nothing
 * else, so visitors can't bypass this backend's validation and rate limiting by
 * calling Supabase's public API. Its connection string is backend-only config.
 */
import pg from "pg";
import type { z } from "zod";
import type { enquirySchema } from "./schema.js";

export type Enquiry = z.output<typeof enquirySchema>;

export type FormsStore = {
  addEnquiry(e: Enquiry): Promise<void>;
  /** Resolves for a new or already-subscribed address, so addresses can't be probed. */
  addSubscriber(email: string): Promise<void>;
  close(): Promise<void>;
};

export function createFormsStore(connectionString: string): FormsStore {
  const pool = new pg.Pool({
    connectionString,
    max: 3, // the role itself is limited to 5 connections
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    ssl: { rejectUnauthorized: false }, // Supabase's pooler uses its own CA; traffic is still encrypted
  });
  // An idle connection dropping must not crash the process.
  pool.on("error", () => {});

  return {
    async addEnquiry(e) {
      await pool.query("insert into public.enquiries (name, email, phone, goal, message) values ($1, $2, $3, $4, $5)", [e.name, e.email, e.phone, e.goal, e.message]);
    },
    async addSubscriber(email) {
      try {
        await pool.query("insert into public.subscribers (email) values ($1)", [email]);
      } catch (err) {
        if ((err as { code?: string }).code !== "23505") throw err; // 23505 = already subscribed
      }
    },
    close: () => pool.end(),
  };
}
