/**
 * ─────────────────────────────────────────────────────────────────────────
 *  PROGRAMMES — the six coaching programmes.
 * ─────────────────────────────────────────────────────────────────────────
 * This one list feeds: the home page programme list, the Programmes page,
 * each programme's own page (/programmes/<slug>), the menu dropdown, the
 * footer links and the comparison table.
 *
 * To EDIT a programme: change the text between the quotes below.
 * To ADD one: copy a whole { ... } block, paste it, and give it a new unique
 *   `slug`, then add a photo for that slug in src/content/images.ts
 *   (`programmes` map). Its page is created automatically.
 * To REMOVE one: delete its whole { ... } block (and links to it in copy).
 * Photos are set in src/content/images.ts, not here.
 */
export type Programme = {
  /** Web address part: /programmes/<slug>. Lowercase letters and hyphens only. Changing it changes the URL. */
  slug: string;
  /** Programme name as shown everywhere. */
  name: string;
  /** Short label under the name in lists, e.g. "1:1 · Ongoing". */
  meta: string;
  /** "Duration" line. */
  duration: string;
  /** "Format" line (where/how often). */
  format: string;
  /** One-sentence summary for cards and the menu. */
  summary: string;
  /** Full paragraph on the Programmes page and the programme's own page. */
  description: string;
  /** "Benefits" bullet points. */
  benefits: string[];
  /** "Who it's for" bullet points. */
  audience: string[];
  /** "A sample week" table on the programme's page. */
  week: { day: string; focus: string }[];
  /** Questions and answers at the bottom of the programme's page. */
  faq: { q: string; a: string }[];
};

export const programmes: Programme[] = [
  {
    slug: "personal-training",
    name: "Personal Training",
    meta: "1:1 · Ongoing",
    duration: "Ongoing, reviewed every 4 weeks",
    format: "In studio, 2–4 sessions a week",
    summary:
      "One-to-one sessions with a dedicated coach, a written plan for every phase and weekly check-ins.",
    description:
      "Our flagship service. You work with one coach who designs your training, sets your nutrition, runs every session and reviews your progress each week. Nothing is generic: every block is written for your body, your schedule and your goal.",
    benefits: [
      "A coach who owns your results, not just your sessions",
      "Programming in planned phases, so progress doesn’t stall",
      "Technique coaching on every rep",
      "Weekly check-ins and plan adjustments",
    ],
    audience: [
      "Anyone who wants maximum accountability",
      "Busy professionals who need every hour to count",
      "People returning to training after a long break",
    ],
    week: [
      { day: "Mon", focus: "Lower body strength" },
      { day: "Tue", focus: "Steps + mobility (at home)" },
      { day: "Wed", focus: "Upper body strength" },
      { day: "Thu", focus: "Recovery" },
      { day: "Fri", focus: "Full body + conditioning" },
      { day: "Sun", focus: "Weekly check-in with your coach" },
    ],
    faq: [
      { q: "How many sessions do I need?", a: "Most clients train two to four times a week with their coach. We agree the number at your consultation, based on your goal and schedule." },
      { q: "Do I need experience?", a: "No. Every plan starts from a full assessment, and your coach teaches technique from the first session." },
    ],
  },
  {
    slug: "strength-training",
    name: "Strength Training",
    meta: "12 weeks",
    duration: "12 weeks",
    format: "In studio or hybrid, 3 sessions a week",
    summary: "A structured 12-week block to build real strength in the squat, hinge, press and pull.",
    description:
      "A periodised strength programme built around the big lifts. You’ll test your starting numbers, train through planned accumulation and intensification phases, and finish with a re-test. Built for people who want to be measurably stronger, not just tired.",
    benefits: [
      "Measured strength gains across key lifts",
      "Better posture, joint health and bone density",
      "Confident, coached technique under load",
      "A clear plan for what to do after week 12",
    ],
    audience: ["Beginners who want to learn to lift properly", "Intermediate lifters who have plateaued", "Athletes in their off-season"],
    week: [
      { day: "Mon", focus: "Squat + accessories" },
      { day: "Wed", focus: "Press + pull" },
      { day: "Fri", focus: "Deadlift + carries" },
      { day: "Sat", focus: "Optional conditioning" },
    ],
    faq: [
      { q: "Is heavy lifting safe?", a: "Lifting with good technique and sensible progression is one of the safest forms of training. Load increases only when your technique is consistent." },
      { q: "Will I get bulky?", a: "Strength training builds muscle gradually. How your body changes depends mostly on nutrition, which your coach sets with you." },
    ],
  },
  {
    slug: "weight-management",
    name: "Weight Management",
    meta: "16 weeks",
    duration: "16 weeks",
    format: "In studio or online, 2–3 sessions a week",
    summary: "Sustainable fat loss built on strength training, simple nutrition and habits that last.",
    description:
      "A steady, measured approach to losing body fat while keeping muscle. Nutrition is set from your real intake, training preserves strength, and your coach adjusts the plan every week from your data, so progress continues without crash dieting.",
    benefits: [
      "Fat loss while keeping muscle and strength",
      "Nutrition built around food you actually eat",
      "Weekly measurements, so you always know it’s working",
      "A maintenance plan to keep the result",
    ],
    audience: ["Anyone with 5–30 kg to lose", "People tired of restrictive diets", "Clients managing weight for health reasons (with GP approval)"],
    week: [
      { day: "Mon", focus: "Full body strength" },
      { day: "Daily", focus: "Step target + food log" },
      { day: "Thu", focus: "Full body strength" },
      { day: "Sat", focus: "Low-intensity cardio" },
    ],
    faq: [
      { q: "How fast will I lose weight?", a: "We aim for a sustainable 0.5–1% of body weight a week. Results vary between individuals." },
      { q: "Do I have to count calories?", a: "Not necessarily. Some clients track; others follow portion guides. Your coach chooses the approach that you can keep up." },
    ],
  },
  {
    slug: "body-transformation",
    name: "Body Transformation",
    meta: "12–24 weeks",
    duration: "12, 16 or 24 weeks",
    format: "In studio, 3–4 sessions a week",
    summary: "Our most intensive programme: training, nutrition and coaching aligned on one visible result.",
    description:
      "A focused, time-bound programme for people who want a dramatic, measurable change in body composition. Expect four sessions a week, precise nutrition, daily accountability and progress photos every fortnight.",
    benefits: [
      "A dramatic, measurable change in body composition",
      "Daily accountability from your coach",
      "Fortnightly progress photos and measurements",
      "A structured transition back to maintenance",
    ],
    audience: ["People with an event or deadline", "Those who want the highest level of support", "Clients ready to commit fully for a set period"],
    week: [
      { day: "Mon", focus: "Lower body" },
      { day: "Tue", focus: "Upper body" },
      { day: "Thu", focus: "Lower body" },
      { day: "Fri", focus: "Upper body + conditioning" },
      { day: "Daily", focus: "Nutrition check-in" },
    ],
    faq: [
      { q: "Which length should I choose?", a: "It depends on your starting point and goal. We recommend a length at your consultation after your assessment." },
      { q: "What happens after?", a: "Every transformation ends with a maintenance phase, so the result lasts." },
    ],
  },
  {
    slug: "nutrition-guidance",
    name: "Nutrition Guidance",
    meta: "Ongoing",
    duration: "Ongoing, minimum 8 weeks",
    format: "Online, weekly check-ins",
    summary: "Personalised nutrition coaching that fits your life, with or without training at the studio.",
    description:
      "Practical nutrition coaching built on evidence, not fads. Your coach reviews your current eating, sets targets for your goal, and helps you build meals and habits that work with your schedule, family and social life.",
    benefits: [
      "Targets set for your body and goal",
      "Meal structures and recipes you’ll actually use",
      "Strategies for eating out, travel and busy weeks",
      "Weekly review and adjustment",
    ],
    audience: ["People who train elsewhere but want expert nutrition", "Anyone confused by conflicting advice", "Clients wanting to improve energy and health markers"],
    week: [
      { day: "Daily", focus: "Simple food log in the app" },
      { day: "Wed", focus: "Mid-week message check-in" },
      { day: "Sun", focus: "Weekly review + targets" },
    ],
    faq: [
      { q: "Do you provide meal plans?", a: "We provide flexible meal structures and recipes rather than rigid plans, so you can keep eating well long term." },
      { q: "Can you help with medical conditions?", a: "We work alongside, never instead of, your doctor or a registered dietitian for medical conditions." },
    ],
  },
  {
    slug: "fitness-coaching",
    name: "Fitness Coaching",
    meta: "In studio + online",
    duration: "Ongoing, monthly plans",
    format: "Hybrid: 1 studio session a week + app programme",
    summary: "Expert programming and accountability for people who train independently.",
    description:
      "For people who like to train on their own but want expert direction. You get a written programme in the app, one coached session a week to refine technique, and weekly feedback on your training data.",
    benefits: [
      "Expert programming at a lower cost than full 1:1",
      "Weekly technique session at the studio",
      "Train anywhere with the app",
      "Weekly feedback from your coach",
    ],
    audience: ["Experienced gym-goers", "People who travel often", "Graduates of our 1:1 programmes"],
    week: [
      { day: "Mon", focus: "App session: strength" },
      { day: "Wed", focus: "Coached studio session" },
      { day: "Fri", focus: "App session: strength" },
      { day: "Sun", focus: "Coach feedback on your week" },
    ],
    faq: [
      { q: "Is this suitable for beginners?", a: "We recommend beginners start with Personal Training, then move to Fitness Coaching once technique is solid." },
      { q: "Which app do you use?", a: "You’ll receive access to our coaching app after your consultation." },
    ],
  },
];

/** Finds one programme by its slug (used by the programme pages). */
export function getProgramme(slug: string) {
  return programmes.find((p) => p.slug === slug);
}
