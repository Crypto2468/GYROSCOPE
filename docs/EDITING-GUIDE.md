# Chris Labrooy | Performance Elite — Editing guide

This guide shows where every piece of website content lives and how to change it. It's written for the site owner and anyone helping them, including people who don't code.

There are two ways to change the site:

| What you want to change | Where | Needs a developer? |
|---|---|---|
| Journal articles, categories, images, enquiries, admin users | **Admin area** at `/admin` | No |
| Business details, menu, programmes, stories, page text, photos, colours | **Code files** listed below | Light editing only |

---

## 1. Using the admin area (no code)

Sign in at **`yoursite.com/admin`**. Accounts are created by the owner, and there's no public sign-up.

- **Write an article:** *New article* → title, short description, content → choose a cover image and a category → **Save draft** or **Publish**.
- **Schedule an article:** set a future *Publication date*. The button changes to **Schedule**, and the article goes live at that time.
- **Feature an article** at the top of the Journal: tick *Feature at the top of the Journal*, or click the ★ in the Articles list.
- **Edit a live article:** open it, make changes, press **Update**. The site updates straight away.
- **Hide or remove an article:** **Unpublish** turns it back into a draft. **Delete** removes it permanently.
- **Preview:** shows a draft exactly as it will look, and only admins can see it.
- **Images:** *Media library* to upload, add alt text (a short description of the image), copy a URL or delete.
- **Categories:** add, rename or delete them. Articles in a deleted category are kept and become uncategorised.
- **Enquiries:** messages from the Get Started form. Mark each one *Contacted* or *Closed*.
- **Team:** owners add or remove admins. Everyone can change their own password here.

---

## 2. Editing content in the code

All paths below start from the project folder. Open the files in any code editor (VS Code is free). Change **only the text inside quotes** `"like this"`, and keep the commas and brackets as they are. If you're running the site locally with `npm run dev`, the page refreshes as soon as you save.

### Business details, menu and social links
**`src/content/site.ts`**
- `contact`: address, phone, email, opening hours (footer and Get Started page). **These are placeholders: replace them before launch.**
- `social`: Instagram, YouTube, TikTok and LinkedIn links (footer).
- `nav`: the top menu links and their order.
- `fitnessGoals`: the options in the *Main goal* dropdown on the Get Started form.

### Programmes
**`src/content/programmes.ts`**: one block per programme: name, short label, duration, format, summary, description, benefits, who it's for, sample week and FAQs. Editing a programme here updates the home page, the Programmes page, the programme's own page, the menu and the footer. The file explains how to add or remove a programme.

### Transformations and testimonials
**`src/content/stories.ts`**: client stories (`stories`) and quotes (`testimonials`).
> ⚠ The current stories are **demonstration content** and are labelled as such on the site. Replace them with real, consented client stories. Then remove the "Demonstration content" badges: search the code for `DemoBadge`.

### Photos
**`src/content/images.ts`**: every photo used on the pages (hero, about, personal training, programmes, stories). To change one, paste a new image URL in place of the old one and update its `…Alt` description. You can upload your own photo in *Admin → Media library* and use **Copy URL**.

### Page text (headlines and paragraphs)
Each page's text is written in its page file. Each file starts with a comment describing the page, and each section is marked with a comment like `═════ HERO ═════`.

| Page | File |
|---|---|
| Home | `src/app/(site)/page.tsx` |
| About | `src/app/(site)/about/page.tsx` |
| Programmes (overview) | `src/app/(site)/programmes/page.tsx` (content comes from `programmes.ts`) |
| Personal Training | `src/app/(site)/personal-training/page.tsx` (`steps`, `features`, `metrics` and `faq` lists at the top) |
| Transformations | `src/app/(site)/transformations/page.tsx` |
| Get Started | `src/app/(site)/get-started/page.tsx` |
| Privacy / Terms | `src/app/(site)/privacy/page.tsx`, `src/app/(site)/terms/page.tsx` (template text: have it reviewed) |
| 404 "Page not found" | `src/app/(site)/not-found.tsx` |
| Big "Find your axis." band | `src/components/site/CtaBand.tsx` |
| Footer | `src/components/site/Footer.tsx` |
| Header / menu | `src/components/site/Header.tsx` (links come from `site.ts`) |

### Form messages
- Thank-you and error messages for the contact form and newsletter: `src/app/actions/public.ts`
- Field rules and error wording (e.g. "Enter a valid email address"): `src/lib/validation.ts`

### Colours and fonts
**`src/app/globals.css`**: the colours at the top (e.g. `--color-gold: #c8a45c;` is the gold accent) change across the whole site. Fonts are loaded in `src/app/layout.tsx`.

### Luxury details (intro, ribbon, gold accents)

- **Home crest** (the turning CL ring): `src/components/site/Crest.tsx`; change `RING_TEXT` for the words around it.
- **Logo**: `src/components/ui/Logo.tsx` (CL monogram and wordmark); favicon: `src/app/icon.svg`.
- **Intro curtain** (wordmark + gold line on first visit): `src/components/site/Intro.tsx`. Remove `<Intro />` from `src/app/(site)/layout.tsx` to turn it off.
- **Scrolling word ribbon** on the home page: edit the `words` list in `src/components/site/Marquee.tsx`.
- **Gold italic words in headings**: wrap a word in `<em className="accent gold-metal">…</em>` on dark sections, or `<em className="accent">…</em>` on light ones. Inner page headers make their last line gold automatically.
- **Smooth scrolling**: `src/components/site/SmoothScroll.tsx` (off on phones and for people who prefer reduced motion).
- **Film grain, gold hairlines, button shine**: classes `.grain`, `.hairline-gold`, `.btn-sheen` in `src/app/globals.css`.

### Search engine and sharing text
- Default site title and description: `src/app/layout.tsx` (`metadata`)
- Each page's title and description: the `metadata` near the top of its page file
- Articles: set *SEO title* and *Meta description* in the admin editor
- Social share image: `src/app/opengraph-image.tsx`

---

## 3. Where things are (project map)

```
src/
  content/        ← EASY EDITS: site details, programmes, stories, photos
  app/(site)/     ← public pages (one folder per page)
  app/admin/      ← admin area pages
  app/actions/    ← what happens when forms are submitted
  app/api/        ← image uploads, view counter, sign-in
  components/
    site/         ← public building blocks (header, footer, cards, forms)
    admin/        ← admin building blocks (editor, sidebar, media library)
    ui/           ← buttons, logo, labels, photo style, animations
  lib/            ← database, sign-in, security, article rendering
prisma/           ← database structure (schema.prisma) and sample data (seed.ts)
scripts/          ← create-admin.ts (create or reset an admin account)
e2e/              ← automated tests
docs/             ← this guide
```

Every file starts with a short comment explaining what it does.

---

## 4. Safe editing checklist

1. Change one thing at a time and check the page in the browser.
2. Keep quotes, commas and brackets intact. If the page shows an error, undo your last change.
3. Before publishing changes, run `npm run typecheck` and `npm run build`. Both must finish without errors.
4. **Never** put passwords or keys in code files. They belong in `.env`, which is never uploaded to GitHub.
