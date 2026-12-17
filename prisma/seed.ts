/**
 * Seeds categories and six sample Journal articles so the site has content
 * on first run. Safe to re-run: existing slugs are skipped.
 *
 *   npm run db:seed
 *
 * Sample cover images are Unsplash URLs (free licence). Replace or delete
 * these articles from /admin at any time.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { renderArticleHtml } from "../src/lib/render-core";
import type { JSONContent } from "@tiptap/core";
import { readingMinutes, slugify, textFromJson } from "../src/lib/text";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const categories = [
  { name: "Nutrition", description: "Eating for performance, body composition and health." },
  { name: "Strength Training", description: "Lifting technique, programming and progression." },
  { name: "Weight Loss", description: "Sustainable fat loss without the extremes." },
  { name: "Fitness Science", description: "What the research actually says." },
  { name: "Workout Tips", description: "Practical advice for better sessions." },
  { name: "Lifestyle", description: "Sleep, stress, travel and training through real life." },
];

type Block = ["h2" | "h3" | "p" | "quote", string] | ["ul" | "ol", string[]];

const t = (text: string): JSONContent[] => {
  // Supports **bold** spans.
  return text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part) =>
    part.startsWith("**") ? { type: "text", text: part.slice(2, -2), marks: [{ type: "bold" }] } : { type: "text", text: part },
  );
};

function doc(blocks: Block[]): JSONContent {
  return {
    type: "doc",
    content: blocks.map(([kind, value]) => {
      switch (kind) {
        case "h2":
          return { type: "heading", attrs: { level: 2 }, content: t(value as string) };
        case "h3":
          return { type: "heading", attrs: { level: 3 }, content: t(value as string) };
        case "quote":
          return { type: "blockquote", content: [{ type: "paragraph", content: t(value as string) }] };
        case "ul":
        case "ol":
          return {
            type: kind === "ul" ? "bulletList" : "orderedList",
            content: (value as string[]).map((li) => ({ type: "listItem", content: [{ type: "paragraph", content: t(li) }] })),
          };
        default:
          return { type: "paragraph", content: t(value as string) };
      }
    }),
  };
}

const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80`;

const articles: {
  title: string;
  category: string;
  excerpt: string;
  cover: { url: string; alt: string };
  daysAgo: number;
  featured?: boolean;
  blocks: Block[];
}[] = [
  {
    title: "Protein, simplified",
    category: "Nutrition",
    excerpt: "How much you need, when it matters, and the simple meal structure our coaches recommend most.",
    cover: { url: u("1466637574441-749b8f19452f"), alt: "Fresh eggs, avocado, tomatoes and greens on a table" },
    daysAgo: 3,
    featured: true,
    blocks: [
      ["p", "If there is one nutrition habit that changes results for almost every client, it is eating enough protein. It helps you build and keep muscle, keeps you full, and makes a calorie deficit far easier to sustain."],
      ["h2", "How much do you need?"],
      ["p", "For most people who strength train, a daily target of **1.6 to 2.2 g of protein per kilogram of body weight** is a sensible range. If you are carrying a lot of body fat, base it on your goal weight instead."],
      ["ul", ["70 kg person: roughly 110–150 g a day", "90 kg person: roughly 145–200 g a day", "Start at the lower end and build up over two weeks"]],
      ["h2", "Does timing matter?"],
      ["p", "Total daily intake matters far more than timing. That said, spreading protein across three or four meals of 30–50 g each is easier to digest and easier to hit."],
      ["quote", "Hit the daily number first. Worry about timing later, if ever."],
      ["h2", "The simple structure we use"],
      ["ol", ["Build every meal around a palm-to-two-palms portion of protein", "Add a fist of vegetables or fruit", "Add a cupped hand of carbohydrate around training", "Add a thumb of fats for flavour"]],
      ["p", "That structure does most of the work without counting anything. Your coach will refine the portions from your check-in data each week."],
    ],
  },
  {
    title: "Why your squat stalls at week six",
    category: "Strength Training",
    excerpt: "Plateaus are predictable. Here is how we programme around them before they start.",
    cover: { url: u("1517963879433-6ad2b056d712"), alt: "Lifter gripping a loaded barbell" },
    daysAgo: 10,
    blocks: [
      ["p", "Almost every new lifter sees fast progress for the first month, then hits a wall somewhere around week six. It is not a lack of effort. It is a predictable result of doing the same thing for too long."],
      ["h2", "What is actually happening"],
      ["p", "Early gains come mostly from your nervous system learning the movement. Once technique settles, progress depends on accumulating enough quality volume and managing fatigue, and a single linear plan stops providing either."],
      ["h2", "How we programme around it"],
      ["ul", ["**Planned phases:** blocks of higher volume followed by blocks of heavier, lower-rep work", "**Deloads:** a lighter week every four to six weeks, before fatigue forces one on you", "**Variation:** paused, tempo or front squats to build weak positions", "**Measured progress:** a weekly top set so we see trends, not one bad day"]],
      ["quote", "A plateau you planned for is just a phase change."],
      ["h2", "What you can do today"],
      ["p", "Log every session. When your top set stops moving for two weeks, change one variable: reps, sets or exercise variation. Not all three at once."],
    ],
  },
  {
    title: "Sleep is a training variable",
    category: "Fitness Science",
    excerpt: "What the research says about recovery, and the evening routine our clients actually stick to.",
    cover: { url: u("1590487988256-9ed24133863e"), alt: "Gym equipment in black and white" },
    daysAgo: 17,
    blocks: [
      ["p", "You do not get stronger in the gym. You get stronger recovering from it, and sleep is where most of that recovery happens."],
      ["h2", "What the research suggests"],
      ["p", "Studies consistently link short sleep with lower training performance, stronger appetite for high-calorie foods and slower recovery. Most adults do best on seven to nine hours."],
      ["h2", "The routine we recommend"],
      ["ol", ["Fix your wake-up time first, even at weekends", "Stop caffeine eight hours before bed", "Dim screens and lights an hour before sleep", "Keep the bedroom cool, dark and quiet", "Write tomorrow’s to-do list before bed, so your mind can switch off"]],
      ["quote", "Treat sleep like a session in your plan. It counts."],
      ["p", "Your coach will ask about sleep at every check-in. When it drops, we adjust training load, because pushing hard on four hours of sleep rarely pays off."],
    ],
  },
  {
    title: "Training through a busy quarter",
    category: "Lifestyle",
    excerpt: "A minimum effective plan for weeks when work takes over, so you hold your progress.",
    cover: { url: u("1514986888952-8cd320577b68"), alt: "Hands chopping fresh vegetables on a board" },
    daysAgo: 24,
    blocks: [
      ["p", "Every client has weeks when work, family or travel take over. The goal in those weeks is not progress. It is holding on to what you have built, so you can pick up where you left off."],
      ["h2", "The minimum effective dose"],
      ["ul", ["Two full-body sessions of 40 minutes", "One heavy compound lift per session", "A daily step target, even if it is lower than usual", "Protein at every meal"]],
      ["p", "Research suggests that strength can be maintained for several weeks on a fraction of your normal training volume, as long as intensity stays high."],
      ["h2", "Planning ahead"],
      ["p", "Tell your coach about busy periods as early as you can. We can front-load harder phases before, and plan a lighter maintenance block during."],
      ["quote", "Busy weeks do not break progress. Disappearing for a month does."],
    ],
  },
  {
    title: "Five warm-up mistakes that cost you strength",
    category: "Workout Tips",
    excerpt: "Your first ten minutes decide the quality of the next fifty. Fix these and your sessions improve immediately.",
    cover: { url: u("1536922246289-88c42f957773"), alt: "Two people doing box jumps in a gym" },
    daysAgo: 31,
    blocks: [
      ["p", "A good warm-up raises your body temperature, rehearses the movement you are about to load and tells you how you feel today. Most people get at least one of those wrong."],
      ["h2", "The mistakes"],
      ["ol", ["**Long, slow cardio first:** five minutes is plenty", "**Static stretching for minutes:** save long holds for after training", "**Skipping ramp-up sets:** build to your working weight in three to five jumps", "**Rushing technique:** warm-up sets are where you practise", "**Ignoring how you feel:** if the bar feels heavy, adjust the plan"]],
      ["h2", "A template that works"],
      ["p", "Five minutes on a bike or rower, two or three mobility drills for the joints you are about to load, then ramp-up sets of your first lift. That is it."],
    ],
  },
  {
    title: "The case for walking more",
    category: "Weight Loss",
    excerpt: "The most underrated fat-loss tool is free, low-stress and easy to recover from.",
    cover: { url: u("1543353071-c953d88f7033"), alt: "Healthy cooked meals on a tray" },
    daysAgo: 38,
    blocks: [
      ["p", "When clients want to lose fat, they often reach for more high-intensity cardio. In most cases we start somewhere less dramatic: more walking."],
      ["h2", "Why walking works"],
      ["ul", ["It burns meaningful energy over a week without adding fatigue", "It does not interfere with recovery from strength training", "It helps manage appetite and stress", "Almost anyone can do more of it, starting today"]],
      ["h2", "How we set targets"],
      ["p", "We look at your current daily average, then add 1,500–2,000 steps and hold that for two weeks before reviewing. Most clients end up between 8,000 and 12,000 a day."],
      ["quote", "The best cardio is the one that still lets you train hard tomorrow."],
    ],
  },
];

async function main() {
  const catIds: Record<string, string> = {};
  for (const [i, c] of categories.entries()) {
    const slug = slugify(c.name);
    const row = await db.category.upsert({
      where: { slug },
      create: { name: c.name, slug, description: c.description, sortOrder: i },
      update: {},
    });
    catIds[c.name] = row.id;
  }

  let created = 0;
  for (const a of articles) {
    const slug = slugify(a.title);
    if (await db.post.findUnique({ where: { slug } })) continue;
    const json = doc(a.blocks);
    const html = renderArticleHtml(json);
    const media = await db.media.upsert({
      where: { storageKey: `external:${a.cover.url}` },
      create: { url: a.cover.url, storageKey: `external:${a.cover.url}`, alt: a.cover.alt, sizeBytes: 0, mimeType: "image/jpeg", width: 1600, height: 1067 },
      update: {},
    });
    const publishedAt = new Date(Date.now() - a.daysAgo * 86_400_000);
    await db.post.create({
      data: {
        title: a.title,
        slug,
        excerpt: a.excerpt,
        contentJson: json as object,
        contentHtml: html,
        categoryId: catIds[a.category],
        coverImageId: media.id,
        authorName: "Performance Elite Coaching",
        status: "PUBLISHED",
        publishedAt,
        featured: !!a.featured,
        readingMinutes: Math.max(3, readingMinutes(textFromJson(json))),
        seoTitle: a.title,
        seoDescription: a.excerpt,
        viewCount: 0,
      },
    });
    created++;
  }
  console.log(`Seed complete: ${categories.length} categories, ${created} new articles.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
