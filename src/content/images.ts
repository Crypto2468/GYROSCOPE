/**
 * Placeholder photography from Unsplash (free to use under the Unsplash
 * licence). Replace these with Performance Elite's own brand shoot when ready:
 * either change the URLs here, or upload new images in /admin/media and
 * paste their URLs.
 *
 * Each line is "name: URL". The *Alt lines are descriptions read by screen
 * readers and search engines; update them when you change a photo.
 * Any https image URL works, e.g. one copied from Admin → Media library.
 * The site shows photos in black and white (see components/ui/Photo.tsx).
 */
// w=2200 asks Unsplash for a web-sized file (not the multi-megabyte original), so pages load fast.
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=2200`;

export const images = {
  // Home hero: a tightly framed athlete, warm light, dark gym. Swap for Chris's own portrait.
  hero: u("1574680088814-c9e8a10d8a4d"),
  heroAlt: "Athlete gripping a loaded barbell in a dark gym",
  cta: u("1778828494354-9b717d36dc99"),
  coaching: u("1648542036561-e1d66a5ae2b1"),
  coachingAlt: "Coach guiding a client through a kettlebell lift",
  aboutHero: u("1789140841652-dfe42d22d8da"),
  aboutStory: u("1554284126-aa88f22d8b74"),
  method: u("1517836357463-d25dfeac3438"),
  ptHero: u("1758875569256-f37c438cac65"),
  ptConsult: u("1758875569399-99a7d80ace43"),
  ptSpot: u("1758875569334-27579a49ed0b"),
  ptPlan: u("1758875569414-120ebc62ada3"),
  coachPortrait: u("1758875568932-0eefd3e60090"),
  gymInterior: u("1637430308606-86576d8fef3c"),
  equipment: u("1590487988256-9ed24133863e"),
  programmes: {
    "personal-training": u("1648542036561-e1d66a5ae2b1"),
    "strength-training": u("1517836357463-d25dfeac3438"),
    "weight-management": u("1541534741688-6078c6bfb5c5"),
    "body-transformation": u("1526506118085-60ce8714f8c5"),
    "nutrition-guidance": u("1543352632-5a4b24e4d2a6"),
    "fitness-coaching": u("1571019614242-c5c5dee9f50b"),
  } as Record<string, string>,
  // Demonstration pairs: stock photos of the same model, NOT real client results.
  demoPairs: [
    { before: u("1605296867304-46d5465a13f1"), after: u("1605296867724-fa87a8ef53fd") },
    { before: u("1574680178050-55c6a6a96e0a"), after: u("1574680088814-c9e8a10d8a4d") },
    { before: u("1772450014666-083b1a23f6a1"), after: u("1772450014622-1c209d012c2e") },
  ],
  journal: {
    nutrition: u("1466637574441-749b8f19452f"),
    strength: u("1517963879433-6ad2b056d712"),
    science: u("1590487988256-9ed24133863e"),
    lifestyle: u("1514986888952-8cd320577b68"),
    tips: u("1536922246289-88c42f957773"),
    weightLoss: u("1543353071-c953d88f7033"),
  },
};
