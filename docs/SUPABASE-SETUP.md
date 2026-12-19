# Supabase setup and deployment: step by step

You do each of these once. Everything is done in the Supabase dashboard (https://supabase.com/dashboard) plus your hosting provider. Nothing here needs a paid plan: the free tier is enough.

## 1. Create the database tables

1. Open your project → **SQL Editor** → **New query**.
2. Open `supabase/migrations/20261218000000_init.sql` from this repo, copy **all** of it, paste it in, click **Run**. You should see "Success. No rows returned".
3. New query again: paste all of `supabase/seed.sql` and **Run**. This carries over the six existing blog posts (text only; covers aren't migrated). Safe to run twice.

(If you use the Supabase CLI: `supabase link` then `supabase db push` runs the same migration.)

## 2. Create the owner account

1. **Authentication → Users → Add user → Create new user.**
2. Enter your email and a strong password (a password manager's 16+ characters is ideal). Tick **Auto Confirm User**. Click **Create user**.
3. Click the new user and copy its **User UID** (a UUID like `3f2a...`).
4. **SQL Editor → New query**, with your UID in place of the placeholder, and **Run**:
   ```sql
   insert into public.admins (user_id) values ('PASTE-THE-USER-UID-HERE');
   ```
   This line is what makes the account the owner. A user who isn't in `public.admins` can sign in to Supabase but is refused by the backend and by the database.

## 3. Disable public registration

1. **Authentication → Sign In / Providers** (in older dashboards: **Authentication → Settings**).
2. Turn **off "Allow new users to sign up"**. Save.
3. Leave only **Email** enabled; make sure **Anonymous sign-ins** and every social provider are off.

You can also apply this (and the redirect URLs) from the command line with `npx supabase config push --remote=YOUR-REF`, which reads `supabase/config.toml`. Before launch, change `site_url` and `additional_redirect_urls` there to your production website and push again.

Users you add yourself in the dashboard still work. You can check it worked: `https://YOUR-REF.supabase.co/auth/v1/settings` (with your publishable key as the `apikey` header) shows `"disable_signup": true`.

## 4. Configure the authentication URLs

**Authentication → URL Configuration**:

- **Site URL:** your production website, e.g. `https://www.yourdomain.co.uk`
- **Redirect URLs:** add `https://www.yourdomain.co.uk/**` and, for local development, `http://localhost:3000/**`

(The site uses email + password only, so no redirect links are sent, but Supabase requires these to be right.)

## 5. Environment variables

**Website** (Vercel, Netlify, your host's settings; locally `.env.local`):

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://www.yourdomain.co.uk` |
| `BACKEND_API_URL` | your deployed API, e.g. `https://api.yourdomain.co.uk` (no trailing slash) |
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Project Settings → API → **Publishable key** |

**Backend API** (your API host's settings; locally `backend/.env`): see `backend/.env.example` and the table in `backend/README.md`. In short: `NODE_ENV=production`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `FORMS_DATABASE_URL` (**the only backend secret**, see below), `ALLOWED_ORIGINS` (your website's origin), `TRUST_PROXY=true` (so rate limits see each visitor's own address).

**`FORMS_DATABASE_URL`** lets the backend save contact enquiries and newsletter sign-ups as the restricted `forms_writer` database role (it can only `INSERT` into those two tables; it can't read anything). Visitors can't write to those tables through Supabase's public API at all. To create it:
1. Set a password: in the SQL Editor run `alter role forms_writer with login password 'a-long-random-password';` (generate one with `openssl rand -hex 24`).
2. Supabase → **Connect → Transaction pooler**, copy the host (e.g. `aws-1-eu-west-1.pooler.supabase.com`), and build `postgresql://forms_writer.YOUR-REF:PASSWORD@HOST:6543/postgres`.
3. Store it only in the backend host's secret settings or the gitignored `backend/.env`.

Never put the `service_role` / secret key anywhere. Nothing needs it.

## 6. Deploy the backend separately

1. Create a new service on any host that runs Node.js 20.9+ (or containers) from this repo with root directory `backend`.
2. Build command `npm ci && npm run build`, start command `npm start`, health check `/health`. (A `Dockerfile` is included if your host prefers containers.)
3. Add the backend environment variables above and deploy.
4. Open `https://YOUR-API/health`: you should see `{"status":"ok",...}`. Then `https://YOUR-API/api/posts` should list the six posts.
5. Set `BACKEND_API_URL` on the website to the API's URL and (re)deploy the website.

## 7. Check it all works

1. Visit `/journal`: the six posts appear.
2. Visit `/admin/login` and sign in. Write a post, preview it, publish it, open it on `/journal`, unpublish it, delete it.
3. Sign out, and confirm `/admin` sends you back to the login page.

## Day to day

- Forgot the password? Supabase → Authentication → Users → the user → **Send password recovery**, or set a new password there.
- Enquiries and newsletter sign-ups are stored in the `enquiries` and `subscribers` tables: **Table Editor** in Supabase.
- Backups: the free tier has no automatic backups. Occasionally export `posts` from the Table Editor (or use `pg_dump`).
- The free tier pauses a project after a week of no activity. Any visit that loads the Journal counts as activity, but keep it in mind for a quiet site.
