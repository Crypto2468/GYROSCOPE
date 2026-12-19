/**
 * CONFIG — the only place the backend reads environment variables.
 * Validated at start-up so a missing or wrong value stops the server with a
 * clear message instead of failing later on a visitor's request.
 */
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  /** Supabase project URL, e.g. https://xxxx.supabase.co */
  SUPABASE_URL: z.url(),
  /** Supabase publishable (anon) key. Safe to expose; the database is protected by Row Level Security. */
  SUPABASE_PUBLISHABLE_KEY: z.string().min(20),
  /**
   * Postgres connection string for the restricted forms_writer role (backend-only secret).
   * Supabase → Connect → Session/Transaction pooler, with the user as forms_writer.<project-ref>.
   */
  FORMS_DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, "must be a postgresql:// connection string"),
  /** Browser origins allowed to call this API directly, comma separated. Empty = no browser access. */
  ALLOWED_ORIGINS: z.string().default(""),
  /** Set to "true" when running behind a reverse proxy / load balancer so the visitor IP is read from X-Forwarded-For. */
  TRUST_PROXY: z.enum(["true", "false"]).default("false"),
});

export type Config = {
  env: "development" | "test" | "production";
  port: number;
  supabaseUrl: string;
  supabaseKey: string;
  formsDatabaseUrl: string;
  allowedOrigins: string[];
  trustProxy: boolean;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment configuration:\n${problems}\nSee backend/.env.example.`);
  }
  const v = parsed.data;
  return {
    env: v.NODE_ENV,
    port: v.PORT,
    supabaseUrl: v.SUPABASE_URL,
    supabaseKey: v.SUPABASE_PUBLISHABLE_KEY,
    formsDatabaseUrl: v.FORMS_DATABASE_URL,
    allowedOrigins: v.ALLOWED_ORIGINS.split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean),
    trustProxy: v.TRUST_PROXY === "true",
  };
}
