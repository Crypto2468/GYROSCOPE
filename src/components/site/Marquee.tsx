/**
 * MARQUEE — a slow ribbon of brand words in italic serif with gold dots.
 * EDIT HERE: change the `words` list.
 */
const words = ["Precision", "Discipline", "Strength", "Consistency", "Transformation", "Accountability"];

export function Marquee() {
  const row = [...words, ...words];
  return (
    <div className="relative overflow-hidden border-y border-graphite bg-carbon py-7 sm:py-9" aria-hidden>
      <div className="marquee">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {row.map((w, i) => (
              <span key={`${k}-${i}`} className="flex items-center">
                <span className="px-6 font-display text-[28px] font-medium italic text-ash sm:px-10 sm:text-[44px]">{w}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-carbon to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-carbon to-transparent" />
    </div>
  );
}
