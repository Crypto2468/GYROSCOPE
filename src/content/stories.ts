import { images } from "./images";

/**
 * DEMONSTRATION CONTENT.
 * These stories are fictional samples that show how real client
 * transformations will be presented. The photos are stock images of
 * models, not results. Replace every entry with real, consented client
 * stories before launch.
 *
 * `stories` feeds /transformations, each story page (/transformations/<slug>)
 * and the home page. `testimonials` feeds the quote sliders.
 * To edit: change the text in quotes. To add a story: copy a whole { ... }
 * block, give it a unique `slug`, and set `before`/`after` to photo URLs
 * (upload photos in Admin → Media library and use "Copy URL").
 * Once real stories are in place, remove the "Demonstration content" labels
 * (search the code for DemoBadge).
 */
export type Story = {
  slug: string;
  name: string;
  age: string;
  goal: string;
  goalKey: "fat-loss" | "strength" | "transformation";
  weeks: number;
  programme: string;
  summary: string;
  before: string;
  after: string;
  journey: { week: string; title: string; text: string }[];
  results: { label: string; from: string; to: string }[];
  quote: string;
};

export const stories: Story[] = [
  {
    slug: "daniel-r",
    name: "Daniel R.",
    age: "30s",
    goal: "Lose fat and rebuild strength",
    goalKey: "fat-loss",
    weeks: 16,
    programme: "Body Transformation",
    summary: "A desk-bound decade, a bad back and a plan he could finally stick to.",
    before: images.demoPairs[0].before,
    after: images.demoPairs[0].after,
    journey: [
      { week: "Week 0", title: "Assessment", text: "Movement screen, body composition and a strength baseline. Lower back pain on long days at the desk." },
      { week: "Weeks 1–4", title: "Foundations", text: "Three sessions a week focused on hinge technique, core control and walking 8,000 steps a day." },
      { week: "Weeks 5–12", title: "Load", text: "Four sessions a week, calorie target set from his food log, weekly adjustments from his check-ins." },
      { week: "Weeks 13–16", title: "Peak and maintain", text: "Final push, then a two-week transition to maintenance calories." },
    ],
    results: [
      { label: "Body weight", from: "94 kg", to: "82 kg" },
      { label: "Body fat", from: "27%", to: "16%" },
      { label: "Back squat", from: "60 kg", to: "110 kg" },
    ],
    quote: "For the first time, I knew exactly why I was doing every session.",
  },
  {
    slug: "priya-s",
    name: "Priya S.",
    age: "40s",
    goal: "Build strength and confidence",
    goalKey: "strength",
    weeks: 12,
    programme: "Strength Training",
    summary: "From never touching a barbell to deadlifting her body weight in twelve weeks.",
    before: images.demoPairs[1].before,
    after: images.demoPairs[1].after,
    journey: [
      { week: "Week 0", title: "Assessment", text: "No lifting experience, low energy, wanted to feel strong again." },
      { week: "Weeks 1–4", title: "Learn the lifts", text: "Squat, hinge, press and pull patterns with light loads and lots of coaching." },
      { week: "Weeks 5–10", title: "Build", text: "Progressive overload in planned waves, protein target introduced." },
      { week: "Weeks 11–12", title: "Test", text: "Re-tested every lift and set targets for the next block." },
    ],
    results: [
      { label: "Deadlift", from: "30 kg", to: "65 kg" },
      { label: "Push-ups", from: "0", to: "12" },
      { label: "Resting heart rate", from: "78 bpm", to: "66 bpm" },
    ],
    quote: "I’d tried every app and every plan. What changed was having someone who noticed when I drifted and pulled me back on course.",
  },
  {
    slug: "sofia-m",
    name: "Sofia M.",
    age: "20s",
    goal: "Get stronger for competition",
    goalKey: "transformation",
    weeks: 24,
    programme: "Personal Training",
    summary: "A structured off-season that took her lifts and her body composition to a new level.",
    before: images.demoPairs[2].before,
    after: images.demoPairs[2].after,
    journey: [
      { week: "Week 0", title: "Assessment", text: "Experienced lifter, stalled for a year, inconsistent nutrition." },
      { week: "Weeks 1–8", title: "Accumulate", text: "Higher volume, technique refinement, structured meal plan." },
      { week: "Weeks 9–20", title: "Intensify", text: "Heavier, lower-rep work, recovery tracked weekly." },
      { week: "Weeks 21–24", title: "Peak", text: "Deload and test week, personal bests on every lift." },
    ],
    results: [
      { label: "Back squat", from: "85 kg", to: "105 kg" },
      { label: "Body fat", from: "24%", to: "19%" },
      { label: "Lean mass", from: "48 kg", to: "51 kg" },
    ],
    quote: "The plan was so clear that the hard part was just turning up. My coach handled the rest.",
  },
];

export const testimonials = [
  { quote: "I’d tried every app and every plan. What changed was having someone who noticed when I drifted and pulled me back on course.", name: "Priya S.", detail: "Strength Training" },
  { quote: "Every session had a purpose. Sixteen weeks in, I’m stronger at 38 than I was at 25.", name: "Daniel R.", detail: "Body Transformation" },
  { quote: "The nutrition coaching was the missing piece. No fads, no guilt, just a plan that fits my week.", name: "Hannah L.", detail: "Nutrition Guidance" },
  { quote: "Precise, calm and relentless about the details. Exactly the coaching I needed.", name: "Marcus T.", detail: "Personal Training" },
];

export function getStory(slug: string) {
  return stories.find((s) => s.slug === slug);
}
