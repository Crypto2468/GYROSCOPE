# End-to-end tests

```
E2E_ADMIN_EMAIL=owner@example.com E2E_ADMIN_PASSWORD=… npm run test:e2e
```

`npm run test:e2e` (scripts/e2e.mjs) builds and starts a fresh backend (port 4100) and a production build of the
website (port 3100), runs every spec, and stops them. It needs `backend/.env` and `.env.local`, and refuses to
run without the owner's credentials (so the admin workflow is never skipped by accident).
`npm run test:e2e:dev` runs Playwright straight against a dev server on :3000.

## Test data written to your Supabase project

| Spec | Row | Identifier |
|---|---|---|
| get-started | 1 enquiry per screen size | name `E2E Test Visitor`, email `e2e-<timestamp>-desktop|phone@example.com` |
| newsletter | up to 3 subscribers | `e2e-<timestamp>-nl-…@example.com`, `e2e-<timestamp>-rl@example.com` |
| admin-blog | 1 post, deleted by the test itself | slug `e2e-test-article-<timestamp>` |

Set `E2E_SKIP_FORM_WRITES=1` to skip the form writes. Clean up the rows with (Supabase → SQL Editor):

```sql
delete from public.enquiries  where email like 'e2e-%@example.com' and name = 'E2E Test Visitor';
delete from public.subscribers where email like 'e2e-%@example.com';
delete from public.posts       where slug like 'e2e-test-article-%' and status = 'draft';
```
