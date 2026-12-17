/**
 * Big-headline sizing helper: returns a CSS font-size that is at most `max`
 * but shrinks so the LONGEST WORD (or line) always fits on one line inside a
 * box of the given width. 0.84em is a safe estimate of one Bodoni capital.
 *
 *   style={{ fontSize: fitFont(["Start", "with", "a", "conversation."], 150, "min(100vw - 2 * clamp(20px, 4vw, 56px), 1100px)") }}
 */
const PAGE_WIDTH = "min(100vw - 2 * clamp(20px, 4vw, 56px), 1328px)";

export function fitFont(parts: string[], max: number, box: string = PAGE_WIDTH) {
  const longest = Math.max(...parts.map((p) => p.length), 5);
  return `min(${max}px, calc((${box}) / ${(longest * 0.84).toFixed(2)}))`;
}

/** Splits a sentence into words for fitFont. */
export const words = (text: string) => text.split(/\s+/);
