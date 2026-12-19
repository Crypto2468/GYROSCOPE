"use client";

/**
 * Transformations grid with Goal and Length filters (runs in the browser).
 * Each story is a before/after pair with the name and headline result.
 */
import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import type { Story } from "@/content/stories";
import { cn } from "@/lib/cn";
import { Reveal } from "@/components/ui/Reveal";

const goals = [
  { key: "all", label: "All goals" },
  { key: "fat-loss", label: "Fat loss" },
  { key: "strength", label: "Strength" },
  { key: "transformation", label: "Transformation" },
] as const;
const lengths = [
  { key: "all", label: "Any length" },
  { key: "short", label: "Up to 12 weeks" },
  { key: "long", label: "13+ weeks" },
] as const;

export function StoryGrid({ stories }: { stories: Story[] }) {
  const [goal, setGoal] = useState<(typeof goals)[number]["key"]>("all");
  const [len, setLen] = useState<(typeof lengths)[number]["key"]>("all");
  const shown = useMemo(
    () =>
      stories.filter(
        (s) =>
          (goal === "all" || s.goalKey === goal) &&
          (len === "all" || (len === "short" ? s.weeks <= 12 : s.weeks > 12)),
      ),
    [stories, goal, len],
  );
  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <FilterGroup label="Goal" options={goals} value={goal} onChange={setGoal} />
        <FilterGroup label="Length" options={lengths} value={len} onChange={setLen} />
      </div>
      <p className="mt-6 text-[13px] text-steel" role="status">
        {shown.length} {shown.length === 1 ? "story" : "stories"}
      </p>
      <ul className="mt-6 grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((s, n) => (
          <Reveal as="li" key={s.slug} index={n % 3} className="group relative">
            <div className="grid grid-cols-2 gap-1.5 overflow-hidden">
              {[s.before, s.after].map((src, i) => (
                <div key={i} className="relative aspect-[3/4] overflow-hidden bg-charcoal">
                  <Image
                    src={src}
                    alt={`${s.name}, ${i ? "after" : "before"} (stock image)`}
                    fill
                    sizes="(min-width:1024px) 20vw, (min-width:768px) 25vw, 45vw"
                    className="object-cover grayscale-[0.85] sepia-[0.15] transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-carbon/85 to-transparent px-3 pb-3 pt-8 text-[11px] uppercase tracking-[0.16em] text-bone">
                    {i ? `Week ${s.weeks}` : "Week 00"}
                  </span>
                </div>
              ))}
            </div>
            <p className="label-mono mt-6 text-[11px] text-steel">
              {s.programme} · Age {s.age} · Sample
            </p>
            <h3 className="t-h2 mt-2.5 text-[clamp(28px,2.8vw,38px)]">
              <Link href={`/transformations/${s.slug}`} className="after:absolute after:inset-0">
                {s.name}
              </Link>
            </h3>
            <p className="t-body mt-3 text-[15.5px]">{s.summary}</p>
            <p className="mt-4 text-[14px] text-bone">
              {s.results[0].label}: {s.results[0].from} <span className="text-steel">→</span> <span className="text-gold">{s.results[0].to}</span>
            </p>
          </Reveal>
        ))}
      </ul>
      {shown.length === 0 && <p className="py-16 text-center text-ash">No stories match those filters yet.</p>}
    </div>
  );
}

function FilterGroup<K extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
}) {
  return (
    <fieldset className="flex flex-wrap items-center gap-x-1 gap-y-1">
      <legend className="sr-only">{label}</legend>
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          aria-pressed={value === o.key}
          onClick={() => onChange(o.key)}
          className={cn(
            "min-h-11 border-b px-3 text-[12.5px] font-medium uppercase tracking-[0.14em] transition-colors",
            value === o.key ? "border-gold text-gold" : "border-transparent text-ash hover:text-bone",
          )}
        >
          {o.label}
        </button>
      ))}
    </fieldset>
  );
}
