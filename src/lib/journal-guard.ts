/**
 * JOURNAL GUARD — returns a real HTTP 404 for unknown articles and categories.
 *
 * With Cache Components the page shell is sent before the page checks whether
 * the article exists, so notFound() alone would answer "200 OK" with a
 * not-found page (a "soft 404"). Next.js recommends checking in the proxy,
 * which runs before streaming starts.
 *
 *  - Known slugs are remembered briefly; unknown ones are ALWAYS re-checked with
 *    the backend, so a post published a second ago is never wrongly blocked.
 *  - If the backend can't be reached, the request is let through (the page then
 *    shows its own error state) instead of turning an outage into 404s.
 */
const BASE = (process.env.BACKEND_API_URL ?? "http://localhost:4000").replace(/\/$/, "");
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const KNOWN_FOR_MS = 60_000;
const CATEGORIES_FOR_MS = 10 * 60_000;

const knownPosts = new Map<string, number>(); // slug -> time until which it is trusted
let categories: { slugs: Set<string>; until: number } | null = null;

async function get(path: string): Promise<Response | null> {
  try {
    return await fetch(`${BASE}${path}`, { signal: AbortSignal.timeout(2500), cache: "no-store" });
  } catch {
    return null;
  }
}

/** true = exists, false = does not exist, null = could not tell. */
export async function articleExists(slug: string): Promise<boolean | null> {
  if (!SLUG.test(slug) || slug.length > 120) return false;
  if ((knownPosts.get(slug) ?? 0) > Date.now()) return true;
  const res = await get(`/api/posts/${slug}`);
  if (!res) return null;
  if (res.status === 200) {
    knownPosts.set(slug, Date.now() + KNOWN_FOR_MS);
    if (knownPosts.size > 500) knownPosts.clear();
    return true;
  }
  return res.status === 404 ? false : null;
}

export async function categoryExists(slug: string): Promise<boolean | null> {
  if (!SLUG.test(slug)) return false;
  if (categories && categories.until > Date.now() && categories.slugs.has(slug)) return true;
  const res = await get("/api/categories");
  if (!res?.ok) return null;
  const list = (await res.json().catch(() => null)) as { slug: string }[] | null;
  if (!list) return null;
  categories = { slugs: new Set(list.map((c) => c.slug)), until: Date.now() + CATEGORIES_FOR_MS };
  return categories.slugs.has(slug);
}
