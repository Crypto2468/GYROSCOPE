"use client";

/**
 * Transformations grid with Goal and Length filters (runs in the browser).
 */
import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import type { Story } from "@/content/stories";
import { cn } from "@/lib/cn";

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
      <div className="flex flex-col gap-4 border-y border-graphite py-5 md:flex-row md:items-center md:justify-between">
        <FilterGroup label="Goal" options={goals} value={goal} onChange={setGoal} />
        <FilterGroup label="Length" options={lengths} value={len} onChange={setLen} />
      </div>
      <p className="mt-5 font-mono text-[12px] uppercase tracking-[0.14em] text-steel" role="status">
        {shown.length} {shown.length === 1 ? "story" : "stories"}
      </p>
      <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((s) => (
          <li key={s.slug} className="group relative">
            <div className="grid grid-cols-2 gap-1 overflow-hidden">
              {[s.before, s.after].map((src, i) => (
                <div key={i} className="relative aspect-[3/4] overflow-hidden bg-charcoal">
                  <Image src={src} alt={`${s.name}, ${i ? "after" : "before"} (stock image)`} fill sizes="(min-width:1024px) 16vw, 50vw" className="object-cover grayscale transition-transform duration-700 group-hover:scale-105" />
                  <span className={cn("absolute left-2 top-2 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em]", i ? "bg-gold text-carbon" : "bg-carbon")}>
                    {i ? `Week ${s.weeks}` : "Week 00"}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-steel">
              {s.programme} · Age {s.age} · Sample
            </p>
            <h3 className="mt-2 font-display text-[26px] sm:text-[36px] font-semibold uppercase leading-none">
              <Link href={`/transformations/${s.slug}`} className="after:absolute after:inset-0">
                {s.name}
              </Link>
            </h3>
            <p className="mt-3 text-[16px] leading-relaxed text-ash">{s.summary}</p>
            <p className="mt-4 font-mono text-[12px] uppercase tracking-[0.14em] text-gold">
              {s.results[0].label}: {s.results[0].from} → {s.results[0].to}
            </p>
          </li>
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
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden className="mr-2 font-mono text-[11px] uppercase tracking-[0.16em] text-steel">{label}</span>
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          aria-pressed={value === o.key}
          onClick={() => onChange(o.key)}
          className={cn(
            "border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors",
            value === o.key ? "border-gold bg-gold text-carbon" : "border-graphite text-ash hover:border-white",
          )}
        >
          {o.label}
        </button>
      ))}
    </fieldset>
  );
}
