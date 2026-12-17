/**
 * Small spaced-out label above headings, e.g. "02 ── PROGRAMMES"
 * (the number, a short gold rule, then the text).
 */
import { cn } from "@/lib/cn";

export function SectionLabel({
  index,
  children,
  className,
  tone = "muted",
}: {
  index?: string;
  children: React.ReactNode;
  className?: string;
  tone?: "muted" | "accent" | "dark";
}) {
  const color = tone === "accent" ? "text-gold" : tone === "dark" ? "text-slate" : "text-steel";
  return (
    <p className={cn("label-mono flex items-center", color, className)}>
      {index ? (
        <>
          <span className="text-gold">{index}</span>
          <span aria-hidden className="mx-3 inline-block h-px w-8 bg-gold/60" />
        </>
      ) : null}
      <span>{children}</span>
    </p>
  );
}
