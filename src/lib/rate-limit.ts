import "server-only";
import { headers } from "next/headers";

// Simple fixed-window limiter kept in memory per server instance.
// Good enough to stop form spam bursts; use Redis/Upstash for multi-region.
const hits = new Map<string, { count: number; reset: number }>();

export async function rateLimit(key: string, max: number, windowMs: number) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  const id = `${key}:${ip}`;
  const now = Date.now();
  const entry = hits.get(id);
  if (!entry || entry.reset < now) {
    hits.set(id, { count: 1, reset: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= max;
}
