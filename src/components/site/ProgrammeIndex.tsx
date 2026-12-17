"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Programme } from "@/content/programmes";
import { cn } from "@/lib/cn";

/** Editorial index of programmes; hovering a row slides its photo in. */
export function ProgrammeIndex({
  programmes,
  images,
}: {
  programmes: Pick<Programme, "slug" | "name" | "meta" | "summary">[];
  images: Record<string, string>;
}) {
  const [active, setActive] = useState(programmes[0].slug);
  const reduce = useReducedMotion();
  const current = programmes.find((p) => p.slug === active)!;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <ul className="border-t border-graphite lg:col-span-8">
        {programmes.map((p, i) => {
          const on = p.slug === active;
          return (
            <li key={p.slug}>
              <Link
                href={`/programmes/${p.slug}`}
                onMouseEnter={() => setActive(p.slug)}
                onFocus={() => setActive(p.slug)}
                className={cn(
                  "group grid grid-cols-[40px_minmax(0,1fr)_28px] items-center gap-4 border-b border-graphite px-2 py-6 transition-colors duration-300 sm:grid-cols-[56px_minmax(0,1fr)_auto_32px] sm:px-3 sm:py-7",
                  on && "bg-charcoal",
                )}
              >
                <span className={cn("font-mono text-[13px] transition-colors", on ? "text-gold" : "text-slate")}>
                  0{i + 1}
                </span>
                <span
                  className={cn(
                    "font-display text-[16px] font-semibold uppercase min-[360px]:text-[19px] min-[380px]:text-[22px] sm:text-[clamp(28px,3.2vw,46px)] leading-none transition-colors",
                    on ? "text-white" : "text-ash",
                  )}
                >
                  {p.name}
                </span>
                <span className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-steel sm:block">{p.meta}</span>
                <span
                  aria-hidden
                  className={cn("text-[22px] transition-all duration-300 group-hover:translate-x-1.5", on ? "text-gold" : "text-slate")}
                >
                  →
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="hidden lg:col-span-4 lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-[4/5] overflow-hidden bg-charcoal">
            <AnimatePresence initial={false}>
              <motion.div
                key={active}
                className="absolute inset-0"
                initial={reduce ? false : { clipPath: "inset(0 0 0 100%)" }}
                animate={{ clipPath: "inset(0 0 0 0%)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                <Image src={images[active]} alt="" fill sizes="(min-width:1024px) 30vw, 0px" className="object-cover grayscale contrast-[1.08]" />
              </motion.div>
            </AnimatePresence>
          </div>
          <p className="mt-5 text-[16px] leading-relaxed text-ash">{current.summary}</p>
        </div>
      </div>
    </div>
  );
}
