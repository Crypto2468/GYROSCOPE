/**
 * BLOG CATEGORIES — a fixed list, served to the website at GET /api/categories.
 * To add or rename one, edit it here. (Posts store the category's slug.)
 */
export const categories = [
  { slug: "nutrition", name: "Nutrition", description: "Eating for performance, body composition and health." },
  { slug: "strength-training", name: "Strength Training", description: "Lifting technique, programming and progression." },
  { slug: "weight-loss", name: "Weight Loss", description: "Sustainable fat loss without the extremes." },
  { slug: "fitness-science", name: "Fitness Science", description: "What the research actually says." },
  { slug: "workout-tips", name: "Workout Tips", description: "Practical advice for better sessions." },
  { slug: "lifestyle", name: "Lifestyle", description: "Sleep, stress, travel and training through real life." },
] as const;

export const categoryBySlug = (slug: string | null | undefined) => categories.find((c) => c.slug === slug) ?? null;
