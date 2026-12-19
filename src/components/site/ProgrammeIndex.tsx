"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { Programme } from "@/content/programmes";
import { cn } from "@/lib/cn";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Programme showcase: the six programme names set large across the full
 * width. Hovering or focusing a row fades that programme's photograph in
 * behind the whole section (desktop only); on phones it is simply the list.
 * `heading` is the section heading, shown above the list.
 */
export function ProgrammeIndex({
  programmes,
  images,
  heading,
}: {
  programmes: Pick<Programme, "slug" | "name" | "meta" | "summary">[];
  images: Record<string, string>;
  heading: React.ReactNode;
}) {
  const [active, setActive] = useState(programmes[0].slug);

  return (
    <section className="relative isolate overflow-hidden border-t rule bg-charcoal" aria-labelledby="programmes-title">
      {/* Backdrop photographs, one per programme; only the active one shows. */}
      <div aria-hidden className="absolute inset-0 -z-10 hidden lg:block">
        {programmes.map((p) => (
          <Image
            key={p.slug}
            src={images[p.slug]}
            alt=""
            fill
            sizes="100vw"
            className={cn(
              "object-cover grayscale-[0.85] sepia-[0.15] transition-opacity duration-700",
              p.slug === active ? "opacity-[0.4]" : "opacity-0",
            )}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal via-charcoal/40 to-charcoal" />
      </div>

      <div className="container-site section-y">
        <Reveal className="mb-[clamp(36px,5vw,64px)] flex flex-wrap items-end justify-between gap-x-10 gap-y-6">{heading}</Reveal>
        <ul>
          {programmes.map((p, n) => {
            const on = p.slug === active;
            return (
              <Reveal as="li" key={p.slug} index={n} className="border-t rule last:border-b">
                <Link
                  href={`/programmes/${p.slug}`}
                  onMouseEnter={() => setActive(p.slug)}
                  onFocus={() => setActive(p.slug)}
                  className="group grid min-h-[84px] grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_auto] lg:py-7"
                >
                  <span className={cn("t-h2 text-[clamp(28px,3.7vw,54px)] transition-[color,transform] duration-500 ease-out-expo group-hover:translate-x-2", on ? "text-bone" : "text-ash")}>
                    {p.name}
                  </span>
                  <span className="col-span-1 row-start-2 text-[13px] uppercase tracking-[0.16em] text-steel lg:col-start-2 lg:row-start-1 lg:normal-case lg:tracking-normal lg:text-[15.5px] lg:leading-snug lg:text-ash">
                    <span className="lg:hidden">{p.meta}</span>
                    <span className={cn("hidden transition-opacity duration-300 lg:inline", on ? "opacity-100" : "opacity-0")}>{p.summary}</span>
                  </span>
                  <span aria-hidden className={cn("row-span-2 text-[22px] transition-all duration-300 group-hover:translate-x-1.5 lg:row-span-1", on ? "text-gold" : "text-steel")}>
                    →
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
