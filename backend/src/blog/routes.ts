import { requireOwner } from "../auth/owner.js";
import type { Db } from "../db/supabase.js";
import { badRequest } from "../http/errors.js";
import type { Route } from "../http/router.js";
import { SLUG_RE } from "./schema.js";
import { createPostsRepo } from "./repository.js";
import { createBlogService } from "./service.js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NO_STORE = { "Cache-Control": "no-store" };

function uuid(v: string) {
  if (!UUID_RE.test(v)) throw badRequest("Invalid id.");
  return v;
}

/**
 * Blog endpoints.
 *   Public (no sign-in):  /api/posts, /api/posts/slugs, /api/posts/:slug, /api/posts/:slug/related, /api/categories
 *   Owner (Bearer token): /api/admin/me, /api/admin/posts[...]
 */
export function blogRoutes(db: Db): Route[] {
  const publicBlog = () => createBlogService(createPostsRepo(db.anon(), db.now), db.now);
  const ownerBlog = async (token: string | null) => createBlogService(createPostsRepo((await requireOwner(db, token)).db, db.now), db.now);

  return [
    // ── public ──
    {
      method: "GET",
      path: "/api/posts",
      async handler({ query }) {
        const category = query.get("category") ?? undefined;
        const exclude = query.get("exclude") ?? undefined;
        if (category && !SLUG_RE.test(category)) throw badRequest("Invalid category.");
        if (exclude && !UUID_RE.test(exclude)) throw badRequest("Invalid exclude id.");
        const body = await publicBlog().listPublished({
          page: Number(query.get("page")) || 1,
          limit: Number(query.get("limit")) || undefined,
          category,
          excludeId: exclude,
        });
        return { body };
      },
    },
    { method: "GET", path: "/api/posts/slugs", handler: async () => ({ body: await publicBlog().getSlugs() }) },
    { method: "GET", path: "/api/posts/:slug", handler: async ({ params }) => ({ body: await publicBlog().getArticle(params.slug) }) },
    { method: "GET", path: "/api/posts/:slug/related", handler: async ({ params }) => ({ body: await publicBlog().getRelated(params.slug) }) },
    { method: "GET", path: "/api/categories", handler: async () => ({ body: await publicBlog().getCategories() }) },

    // ── owner ──
    {
      method: "GET",
      path: "/api/admin/me",
      async handler({ token }) {
        const owner = await requireOwner(db, token);
        return { body: { id: owner.id, email: owner.email }, headers: NO_STORE };
      },
    },
    { method: "GET", path: "/api/admin/posts", handler: async ({ token }) => ({ body: await (await ownerBlog(token)).listAll(), headers: NO_STORE }) },
    {
      method: "POST",
      path: "/api/admin/posts",
      async handler(ctx) {
        const blog = await ownerBlog(ctx.token);
        return { status: 201, body: await blog.save(null, await ctx.json()), headers: NO_STORE };
      },
    },
    { method: "GET", path: "/api/admin/posts/:id", handler: async ({ token, params }) => ({ body: await (await ownerBlog(token)).getForEdit(uuid(params.id)), headers: NO_STORE }) },
    { method: "GET", path: "/api/admin/posts/:id/preview", handler: async ({ token, params }) => ({ body: await (await ownerBlog(token)).preview(uuid(params.id)), headers: NO_STORE }) },
    {
      method: "PUT",
      path: "/api/admin/posts/:id",
      async handler(ctx) {
        const blog = await ownerBlog(ctx.token);
        return { body: await blog.save(uuid(ctx.params.id), await ctx.json()), headers: NO_STORE };
      },
    },
    {
      method: "POST",
      path: "/api/admin/posts/:id/status",
      async handler(ctx) {
        const blog = await ownerBlog(ctx.token);
        return { body: await blog.setStatus(uuid(ctx.params.id), await ctx.json()), headers: NO_STORE };
      },
    },
    {
      method: "DELETE",
      path: "/api/admin/posts/:id",
      async handler({ token, params }) {
        await (await ownerBlog(token)).remove(uuid(params.id));
        return { status: 204, headers: NO_STORE };
      },
    },
  ];
}
