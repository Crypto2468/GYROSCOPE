"use client";

/**
 * TESTIMONIAL SLIDER — one quote at a time, centred, with previous/next
 * controls and swipe on touch screens. Quotes come from `testimonials` in
 * src/content/stories.ts (currently sample quotes, labelled as such).
 */
import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type T = { quote: string; name: string; detail: string };

export function TestimonialSlider({ items }: { items: T[] }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const go = (d: number) => setI((v) => (v + d + items.length) % items.length);
  // Horizontal swipe on touch screens.
  const start = useRef<{ x: number; y: number } | null>(null);
  const t = items[i];
  return (
    <div aria-roledescription="carousel" aria-label="Client testimonials" className="text-center">
      <div
        className="grid min-h-[300px] touch-pan-y place-items-center sm:min-h-[340px]"
        aria-live="polite"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") start.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const s0 = start.current;
          start.current = null;
          if (!s0) return;
          const dx = e.clientX - s0.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s0.y)) go(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.figure
            key={i}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <blockquote className="t-quote mx-auto max-w-[22em]">“{t.quote}”</blockquote>
            <figcaption className="mt-8 text-[15px] text-ash">
              <span className="font-medium text-bone">{t.name}</span>
              <span className="text-steel"> · {t.detail} · Sample</span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div className="mt-8 flex items-center justify-center gap-2">
        <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="flex h-11 w-11 items-center justify-center text-[20px] text-bone transition-colors hover:text-gold">
          ←
        </button>
        <span className="min-w-14 text-center text-[13px] tabular-nums tracking-[0.12em] text-steel">
          {i + 1} / {items.length}
        </span>
        <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="flex h-11 w-11 items-center justify-center text-[20px] text-bone transition-colors hover:text-gold">
          →
        </button>
      </div>
    </div>
  );
}
