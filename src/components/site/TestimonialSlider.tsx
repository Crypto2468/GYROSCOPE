"use client";

/**
 * TESTIMONIAL SLIDER — one quote at a time with previous/next buttons and
 * swipe on touch screens. Quotes come from `testimonials` in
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
    <div aria-roledescription="carousel" aria-label="Client testimonials">
      <div
        className="min-h-[260px] touch-pan-y sm:min-h-[300px]"
        aria-live="polite"
        onPointerDown={(e) => { if (e.pointerType !== "mouse") start.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => {
          const s0 = start.current;
          start.current = null;
          if (!s0) return;
          const dx = e.clientX - s0.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s0.y)) go(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => { start.current = null; }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.figure
            key={i}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.45 }}
          >
            <blockquote className="display max-w-[1200px] text-[clamp(26px,4.6vw,68px)] font-medium normal-case! italic leading-[1.04]">
              “{t.quote}”
            </blockquote>
            <figcaption className="mt-10 font-mono text-[13px] uppercase tracking-[0.14em]">
              {t.name} <span className="text-steel">· {t.detail} · Sample</span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div className="mt-10 flex items-center gap-5">
        <span className="font-mono text-[12px] text-steel">
          {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
        <div className="h-0.5 w-40 bg-graphite sm:w-52">
          <div className="h-0.5 bg-gold transition-[width] duration-500" style={{ width: `${((i + 1) / items.length) * 100}%` }} />
        </div>
        <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="flex h-12 w-12 items-center justify-center border border-graphite text-[16px] sm:text-[18px] transition-colors hover:border-white">
          ←
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="flex h-12 w-12 items-center justify-center border border-white text-[16px] sm:text-[18px] transition-colors hover:bg-white hover:text-carbon">
          →
        </button>
      </div>
    </div>
  );
}
