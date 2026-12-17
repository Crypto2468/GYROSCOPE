/**
 * ─────────────────────────────────────────────────────────────────────────
 *  SITE DETAILS — the main file to edit for business information.
 * ─────────────────────────────────────────────────────────────────────────
 * Anything changed here updates everywhere it is used (header, footer,
 * Get Started page, menus). Keep the quotes "..." around each value.
 * After editing, save the file; the dev server reloads automatically.
 */
export const site = {
  /** Brand name (used in the footer and copyright line). */
  name: "Chris Labrooy | Performance Elite",
  /** Short brand name used inside sentences. */
  shortName: "Performance Elite",
  /** Coach / owner name. */
  coach: "Chris Labrooy",
  /** Short tagline. */
  tagline: "Become elite.",

  /** CONTACT DETAILS — shown in the footer and on /get-started.
   *  ⚠ Placeholders: replace with the real address, phone, email and hours before launch. */
  contact: {
    address: "[Studio address], London",
    phone: "+44 (0)20 0000 0000",
    email: "hello@yourdomain.co.uk",
    hours: "Mon–Fri 06:00–21:00 · Sat 08:00–14:00",
  },

  /** SOCIAL LINKS — footer "Follow" column. Replace each href with the full
   *  profile URL, e.g. "https://instagram.com/chrislabrooy". Remove a line to hide it. */
  social: [
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "YouTube", href: "https://youtube.com/" },
    { label: "TikTok", href: "https://tiktok.com/" },
    { label: "LinkedIn", href: "https://linkedin.com/" },
  ],

  /** MAIN MENU — links in the top navigation, in this order.
   *  "label" is the text shown, "href" is the page address. */
  nav: [
    { label: "Programmes", href: "/programmes" },
    { label: "Personal Training", href: "/personal-training" },
    { label: "Transformations", href: "/transformations" },
    { label: "Journal", href: "/journal" },
    { label: "About", href: "/about" },
  ],
};

/**
 * GOAL OPTIONS — the "Main goal" dropdown on the Get Started form.
 * Add, remove or reword options here; the form and its validation update
 * automatically. (Enquiries already saved keep the wording they were sent with.)
 */
export const fitnessGoals = [
  "Lose body fat",
  "Build muscle",
  "Get stronger",
  "Body transformation",
  "Improve health and fitness",
  "Nutrition support",
  "Not sure yet",
] as const;
