/**
 * Fixed-window rate limiter kept in memory. It slows down form spam on a single
 * server instance. If you run several instances, each has its own counters.
 */
export function createRateLimiter() {
  const hits = new Map<string, { count: number; reset: number }>();
  return {
    /** Returns true while `key` is within `max` calls per `windowMs`. */
    allow(key: string, max: number, windowMs: number): boolean {
      const now = Date.now();
      if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
      const entry = hits.get(key);
      if (!entry || entry.reset < now) {
        hits.set(key, { count: 1, reset: now + windowMs });
        return true;
      }
      entry.count += 1;
      return entry.count <= max;
    },
  };
}
export type RateLimiter = ReturnType<typeof createRateLimiter>;
