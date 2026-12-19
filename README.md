# Chris Labrooy | Performance Elite

Premium personal training and coaching website with a blog (the "Journal") and a simple admin where the owner writes and publishes posts.

> **Editing content?** See [docs/EDITING-GUIDE.md](docs/EDITING-GUIDE.md).
> **Setting up Supabase and deploying?** See [docs/SUPABASE-SETUP.md](docs/SUPABASE-SETUP.md) (exact steps).
> **Backend API:** [backend/README.md](backend/README.md).

## Architecture

Two separately deployable parts, plus the database:

```
Browser ──> Website (Next.js, this folder)  ──>  Backend API (backend/, plain Node.js)  ──>  Supabase (PostgreSQL + Auth)
              pages, admin UI, SEO                 validation, rules, safe HTML               data + Row Level Security
```

- **Website** (`src/`): public pages, the admin screens, and the owner's sign-in (Supabase Auth, email + password). It never touches the database for blog data; it calls the backend.
- **Backend** (`backend/`): its own package with its own `package.json`. It verifies the owner's access token, checks the owner identity, validates input, renders sanitised HTML and reads/writes Supabase. No secrets, no local files, no framework.
- **Database** (`supabase/`): SQL migrations with constraints, indexes and Row Level Security. Visitors can read published posts only; only the owner can see drafts or change anything.

| Layer | Choice |
|---|---|
| Website | Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4, `motion` |
| Editor | TipTap 3 (free, open source). Blogs are text-only |
| Backend | Node.js 20+ HTTP server in TypeScript, `zod`, `sanitize-html`, `@supabase/supabase-js` |
| Data and auth | Supabase PostgreSQL and Supabase Auth (free tier) |
| Tests | Backend unit and HTTP tests (`node:test`), Playwright end-to-end tests |

## Run locally

Requirements: Node.js 20.9+ and a Supabase project set up with `docs/SUPABASE-SETUP.md` (steps 1 to 3).

```bash
npm install && npm --prefix backend install
cp .env.example .env.local                 # fill in the Supabase URL and publishable key
cp backend/.env.example backend/.env       # same two values
npm run dev:api                            # backend  -> http://localhost:4000  (terminal 1)
npm run dev                                # website  -> http://localhost:3000  (terminal 2)
```

Sign in at http://localhost:3000/admin/login (there is also an *Admin login* link in the site footer).

## Folder structure

```
backend/                 Backend API (separate package). See backend/README.md
supabase/
  migrations/            SQL schema, constraints, indexes, Row Level Security
  seed.sql               The original six blog posts
src/
  proxy.ts               /admin gate: refreshes the Supabase session, sends signed-out visitors to login
  app/
    (site)/              Public pages (home, about, programmes, journal, get-started, ...)
    admin/login/         Sign-in page
    admin/(panel)/       Admin pages: post list (/admin), new post, edit post, preview
    actions/             Server actions (sign in/out, posts, public forms): thin wrappers around the backend API
    journal/rss.xml  sitemap.ts  robots.ts  opengraph-image.tsx
  components/            ui/ (design system), site/ (public), admin/ (editor, top bar)
  content/               Programmes, stories, site details, image list
  lib/                   api.ts (backend client), posts.ts (cached public reads), dal.ts (owner session)
  utils/supabase/        Supabase Auth helpers (sign-in only)
e2e/                     Playwright tests
docs/                    Editing guide and Supabase setup guide
```

**Public visibility rule:** a post is public only when its status is `published` and its publish date has passed. This is enforced twice: by the backend and by a Row Level Security policy in the database.

## Writing and publishing

1. **Admin -> New post.** Enter a title (the URL slug is filled in for you), a short description and the content. The toolbar has headings, bold, italic, underline, strikethrough, lists, quotes, dividers and links.
2. Optionally pick a **category** (the list is in `backend/src/blog/categories.ts`) and fill the **SEO title and meta description**.
3. **Save draft** any time; drafts are never public. **Preview** shows the post as visitors will see it. **Publish** makes it live (it needs at least 20 words).
4. To change a live post, edit it and press **Update**. **Unpublish** returns it to draft; **Delete** removes it permanently.

Changes show on the Journal immediately (the website caches reads and refreshes them when you save).

## Tests

```bash
npm run test:api       # backend: validation, publishing rules, auth refusal, CORS, config (no network needed)
npm run typecheck      # website + backend
npm run lint
npm run build          # website
# End-to-end (needs the backend and website running and a Supabase owner account):
E2E_ADMIN_EMAIL=you@example.com E2E_ADMIN_PASSWORD='your-password' PW_CHANNEL=chrome npm run test:e2e
```

The end-to-end test signs in, writes a post, saves a draft (checking it isn't public), previews, publishes (checking Journal, home page and RSS), edits, unpublishes, deletes and signs out. It creates and removes its own post in your database.

## Deploying

Deploy the website and the backend separately; see [docs/SUPABASE-SETUP.md](docs/SUPABASE-SETUP.md) for the exact steps and environment variables. The backend is hosting-provider independent (Node.js, or the included `Dockerfile`).

## Before launch

- Replace the placeholder contact details in `src/content/site.ts`.
- Replace demo transformations and testimonials (`src/content/stories.ts`) with real, consented client stories.
- Have the Privacy and Terms pages reviewed.
- Stock photography is served from Unsplash (`src/content/images.ts`); swap in your own shoots when ready.

## Security notes

- The browser only ever receives the Supabase *publishable* key. No `service_role` key exists anywhere in this project. The one backend secret is `FORMS_DATABASE_URL`, a restricted role that can only insert contact/newsletter rows.
- There is no registration. Public sign-up is switched off in Supabase, and a user must also be listed in `public.admins` to be treated as the owner.
- Every admin API call verifies the access token with Supabase and checks `is_admin()`; the database repeats the check in Row Level Security. Sessions are httpOnly cookies managed by Supabase's SSR helper.
- Post HTML is generated on the server and sanitised with an allow-list; there are no images, scripts or unsafe links. Inputs are validated by the backend and again by `CHECK` constraints.
- The contact form has a honeypot and the backend rate-limits both public forms. Visitors cannot write to those tables directly through Supabase: only the backend's `forms_writer` role can.
- `/admin` is `noindex` and disallowed in `robots.txt`. Security headers are set in `next.config.ts` (website) and `backend/src/app.ts` (API).
