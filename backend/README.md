# Backend API

A small, independent Node.js service (no web framework) that serves the blog and the owner's admin operations. It stores everything in **Supabase PostgreSQL** and has **no secrets**: it uses Supabase's public (publishable) key, and the database's Row Level Security decides what each caller may see or change. It does not use the local disk, so it can run on any host and be scaled or restarted freely.

```
backend/
  src/
    server.ts            starts the HTTP server, graceful shutdown
    app.ts               security headers, CORS, routing, error handling, request logs
    config.ts            reads and validates environment variables (fails fast)
    db/supabase.ts       the two Supabase clients: anon (visitors) and asUser(token) (owner)
    auth/owner.ts        verifies the access token, then checks the user is the owner
    blog/                categories, schema (validation), render (safe HTML), repository (SQL), service (rules), routes
    forms/               contact-form and newsletter endpoints (store.ts writes as the forms_writer role)
    http/                tiny router, CORS, error classes
    lib/                 logger, rate limiter
  test/                  unit and HTTP tests (no network needed)
  Dockerfile             optional container image
```

## API

| Method and path | Who | What |
|---|---|---|
| `GET /health` | anyone | `{"status":"ok"}`; for uptime monitors and load balancers |
| `GET /api/posts?page=&limit=&category=&exclude=` | anyone | published posts (cards), paginated |
| `GET /api/posts/slugs` | anyone | slugs and update times of published posts (sitemap) |
| `GET /api/posts/:slug` | anyone | one published article (HTML rendered and sanitised) |
| `GET /api/posts/:slug/related` | anyone | up to three related articles |
| `GET /api/categories` | anyone | categories with published counts |
| `POST /api/enquiries`, `POST /api/subscribers` | anyone | contact form, newsletter (validated, rate limited) |
| `GET /api/admin/me` | owner | confirms the token belongs to the owner |
| `GET/POST /api/admin/posts` | owner | list all posts (drafts too) / create |
| `GET/PUT/DELETE /api/admin/posts/:id` | owner | read / update / delete |
| `POST /api/admin/posts/:id/status` | owner | `{"status":"draft"\|"published"}` |
| `GET /api/admin/posts/:id/preview` | owner | rendered preview of any post |

Owner calls need `Authorization: Bearer <Supabase access token>`. Errors are JSON: `{"error": "...", "errors": {"field": "..."}}`.

## How security works

1. The owner signs in with **Supabase Auth** (email + password) on the website. The website sends the access token to this API.
2. For each owner request the backend asks Supabase Auth to **verify the token**, then calls the database function `is_admin()` to confirm the user is the single owner listed in `public.admins`. Anyone else gets `403`; no token gets `401`.
3. Owner queries run **with the owner's token**, so the database's RLS policies apply too: even a bug in this code can't expose drafts or let visitors write.
4. Visitor queries run with the anonymous client: RLS only lets them read posts that are published and whose publish date has passed, and nothing else. They have no access to the contact/newsletter tables.
4b. Contact and newsletter submissions are validated and rate-limited here, then written by the restricted `forms_writer` Postgres role (`src/forms/store.ts`). It can only `INSERT` into those two tables, so visitors can't bypass this service by calling Supabase directly.
5. Inputs are validated (`zod`) before anything is saved, rich text is rendered to HTML on the server with an allow-list sanitiser (no images, scripts or unsafe links), and the database repeats the key limits as `CHECK` constraints.

The SQL lives in `../supabase/migrations/`.

## Run locally

```bash
cd backend
cp .env.example .env     # then fill in SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY
npm install
npm run dev              # http://localhost:4000   (restarts on changes)
npm test                 # unit + HTTP tests, no network or database needed
npm run typecheck
```

From the repo root, `npm run dev:api` starts it and `npm run dev` starts the website.

## Deploy (any host)

Use any host that runs Node.js 20.9+ or containers (Render, Railway, Fly.io, a VPS, Cloud Run...).

| Setting | Value |
|---|---|
| Root / working directory | `backend` |
| Build command | `npm ci && npm run build` |
| Start command | `npm start` (runs `node dist/server.js`) |
| Health check path | `/health` |
| Port | the host's `PORT` variable is respected (default 4000) |

Environment variables (`FORMS_DATABASE_URL` is a secret, the rest are not; see `.env.example`):

| Variable | Example | Notes |
|---|---|---|
| `NODE_ENV` | `production` | |
| `SUPABASE_URL` | `https://abcd.supabase.co` | Supabase → Project Settings → API |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` | the *publishable* key, **never** the secret / `service_role` key |
| `FORMS_DATABASE_URL` | `postgresql://forms_writer.REF:PASSWORD@aws-1-eu-west-1.pooler.supabase.com:6543/postgres` | **secret**: restricted role, insert-only on two tables. Keep in your host's secret settings |
| `ALLOWED_ORIGINS` | `https://www.yourdomain.co.uk` | browsers allowed to call the API directly. The website's server calls it server-to-server, so this can be empty |
| `TRUST_PROXY` | `true` | **set to `true` in production.** The website forwards each visitor's address in `X-Forwarded-For`; without this flag every visitor shares the website server's address and therefore one rate-limit bucket (5 submissions per 10 minutes for the whole site). Only enable it when the backend is reachable through your host's proxy or from the website, so clients can't choose their own address |

Always serve the API over HTTPS. Logs are one JSON object per line on stdout/stderr (request method, path, status, duration; errors with stack traces; never tokens or passwords). `SIGTERM` triggers a graceful shutdown.

The rate limiter (5 form submissions per 10 minutes per visitor) is in memory per instance. If you later run several instances, put a shared limiter in front or use your host's rate limiting.

### Publication dates use the database's clock
A post is shown once its `published_at` is no later than the database's `now()`. The backend therefore stamps `published_at` with the database's time, learned from the `Date` header of Supabase's own responses (`src/db/supabase.ts`), a few seconds in the past. If it used this server's clock, a host whose clock runs ahead would hide freshly published posts until the database caught up. Keep the host's clock synchronised (NTP) anyway.
