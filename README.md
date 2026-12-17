# Chris Labrooy | Performance Elite

Premium personal training and coaching website with a built-in Journal CMS.

> **Editing content?** See [docs/EDITING-GUIDE.md](docs/EDITING-GUIDE.md) for where every piece of text, photo and setting lives.

- **Public site:** Home, About, Programmes (6 programme pages), Personal Training, Transformations (demo content, clearly labelled), Journal (listing, categories, articles, RSS), Get Started (consultation form), Privacy, Terms.
- **Admin (`/admin`):** secure sign-in, dashboard with stats and view trends, article editor (rich text, cover images, categories, SEO, drafts, scheduling, featured article, preview), media library, categories, enquiries inbox, team management.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4, `motion` for animation, Bodoni Moda (headings) / Jost (body), black and gold palette |
| Database | PostgreSQL via Prisma 7 (`@prisma/adapter-pg`) |
| Auth | Better Auth (email + password, database sessions, httpOnly cookies, sign-up disabled, rate-limited sign-in) |
| Editor | TipTap 3; HTML rendered on the server and sanitised with an allow-list |
| Images | Local disk (`./storage/uploads`) or Supabase Storage |
| Tests | Playwright end-to-end test of the full publishing workflow |

## Folder structure

```
prisma/
  schema.prisma          Database schema
  migrations/            SQL migrations
  seed.ts                6 categories + 6 sample articles
scripts/create-admin.ts  Creates or resets an admin account (server-side only)
docs/EDITING-GUIDE.md    Where to edit content (for the site owner)
e2e/admin-blog.spec.ts   End-to-end admin → public workflow test
src/
  proxy.ts               Fast gate: /admin without a session cookie → /admin/login
  app/
    (site)/              Public pages (home, about, programmes, journal, get-started, …)
    admin/login/         Sign-in page
    admin/(panel)/       Protected admin pages (dashboard, posts, media, categories, enquiries, team)
    actions/             Server actions (public forms, admin mutations)
    api/auth/[...all]/   Better Auth endpoints
    api/admin/upload/    Image upload (admins only)
    api/views/           Article view counter
    uploads/[...key]/    Serves locally stored images
    sitemap.ts robots.ts opengraph-image.tsx icon.svg
  components/            ui/ (design system), site/ (public), admin/ (CMS)
  content/               Programmes, stories, site details, image list
  lib/                   auth, db, data access (posts.ts public, admin-data.ts admin), validation, rendering, storage
```

## Database schema (summary)

- `user`, `session`, `account`, `verification`: Better Auth tables. `user.role` is `OWNER` or `EDITOR`.
- `post`: title, unique slug, excerpt, `contentJson` (editor JSON), `contentHtml` (sanitised), cover image, category, author name, status `DRAFT | SCHEDULED | PUBLISHED`, `publishedAt`, featured, SEO title/description, reading time, view count.
- `category`: name, slug, description, sort order.
- `media`: URL, storage key, alt text, dimensions, size, type.
- `post_view_daily`: views per article per day (dashboard chart).
- `enquiry`: consultation requests (status `NEW | CONTACTED | CLOSED`).
- `subscriber`: newsletter emails.

**Public visibility rule:** an article is public only when its status is `PUBLISHED` or `SCHEDULED` **and** `publishedAt` is in the past. Every public query goes through `src/lib/posts.ts`, which applies that rule, so drafts can't be reached from the site.

## Run locally

Requirements: Node.js 20.9+ and PostgreSQL 14+.

```bash
npm install                      # also generates the Prisma client
cp .env.example .env             # then fill in DATABASE_URL and BETTER_AUTH_SECRET
npm run db:deploy                # create tables
npm run db:seed                  # optional: sample categories and articles
npm run admin:create             # create the first admin (see below)
npm run dev                      # http://localhost:3000
```

Generate a secret with `openssl rand -base64 32`.

## Create the first administrator

There is **no public registration page**, and no credentials are stored in the frontend. Admins are created on the server:

```bash
npm run admin:create
```

It asks for a name, email and password (10+ characters; typing is hidden), or reads `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`. The first account is an **Owner**. Running it again with an existing email resets that password and signs out its sessions. After the account exists, remove `ADMIN_PASSWORD` from `.env`.

Owners can add more admins (Owner or Editor) from **Admin → Team**. Everyone can change their own password there.

## Signing in

Go to `/admin` (you'll be sent to `/admin/login`). Five sign-in attempts per minute are allowed per IP. Sessions last 7 days and are stored in the database; **Sign out** in the sidebar ends the session.

## Publishing and managing articles

1. **Admin → New article.** Enter a title (the URL slug is filled in for you), a short description, and the content. The toolbar has headings, bold, italic, underline, strikethrough, lists, quotes, dividers, links and images.
2. **Cover image:** upload (JPG, PNG, WebP or GIF up to 5 MB) or choose from the media library. Add alt text.
3. Choose a **category**, check the **author**, and optionally fill the **SEO title and meta description** (a search preview shows how it will look).
4. **Save draft** at any time. Drafts are never shown on the site. Use **Preview** to see the article as it will appear.
5. **Publish** makes it live immediately. To schedule, set a future **publication date**; the button changes to **Schedule**, and the article appears automatically at that time.
6. Tick **Feature at the top of the Journal** to make it the Journal's lead article (one at a time).
7. To change a live article, edit and press **Update**. Changes appear on the site straight away.
8. **Unpublish** returns it to draft and removes it from the site. **Delete** removes it permanently.

The **Articles** list filters by status, category and title, and has quick actions (publish, unpublish, feature, preview, delete). **Media library** manages images and alt text. **Categories** adds, renames and deletes categories. **Enquiries** lists Get Started submissions.

## Tests

```bash
npm run typecheck
npm run build
PW_CHANNEL=chrome npm run test:e2e   # e2e/admin-blog.spec.ts needs ADMIN_EMAIL / ADMIN_PASSWORD of an existing admin in .env
```

The test signs in, creates an article with a cover, rich content and category, saves a draft and checks it is not public, publishes it and checks it appears in the Journal and on the homepage, opens it, edits it and checks the change is live, unpublishes and deletes it and checks it's gone, signs out, and checks the admin area and upload API are blocked. Run `npx playwright install chromium` first if you don't have Chrome. Each run leaves one test image in the media library.

## Deploy (Vercel + Supabase, recommended)

1. **Database and storage:** create a Supabase project. Copy the **Session pooler** connection string for `DATABASE_URL`. In Storage, create a **public** bucket called `media`.
2. **Push the code** to a private GitHub repository and import it in Vercel.
3. **Environment variables** in Vercel: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` (your domain, e.g. `https://www.yourdomain.co.uk`), `STORAGE_DRIVER=supabase`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET=media`.
4. **Build command:** `npx prisma migrate deploy && npm run build` (or run `npm run db:deploy` once from your machine against the production database).
5. **First admin:** from your machine, with `DATABASE_URL` pointing at production, run `npm run admin:create`.
6. Add your domain in Vercel and update `BETTER_AUTH_URL` / `NEXT_PUBLIC_SITE_URL` to match.

The service role key is used only on the server (uploads). Only `NEXT_PUBLIC_SITE_URL` reaches the browser.

**Self-hosting** (`npm run build && npm start` on a VPS) also works with `STORAGE_DRIVER=local`. Keep `./storage/uploads` on persistent disk and back it up with the database.

## Before launch

- Replace the placeholder contact details in `src/content/site.ts`.
- Replace demo transformations and testimonials (`src/content/stories.ts`) with real, consented client stories.
- Have the Privacy and Terms pages reviewed.
- Stock photography is served from Unsplash (`src/content/images.ts`); swap in your own shoots when ready.

## Security notes

- No credentials or secrets in client code; only `NEXT_PUBLIC_SITE_URL` is public.
- Sign-up is disabled in the auth config. Accounts come only from `admin:create` or an Owner.
- Every admin page, server action and API route checks the session against the database (`src/lib/dal.ts`); the proxy is only a fast first gate.
- Article HTML is generated on the server and sanitised with an allow-list. Uploads are checked by file contents, not by the browser's file type.
- Forms are validated on the server (zod), rate limited, and the enquiry form has a honeypot.
- `/admin` is `noindex` and disallowed in `robots.txt`. Security headers are set in `next.config.ts`.
- Unknown or unpublished article URLs render the not-found page with `noindex`. With Cache Components the first request for a slug that wasn't prerendered can carry a 200 status (documented Next.js streaming behaviour); the article content is never sent.
