/**
 * LOGO — CHRIS LABROOY | PERFORMANCE ELITE
 * <Mark />     the "CL" monogram in a thin gold ring (favicon, crest, small spaces)
 * <Wordmark /> the monogram + "CHRIS LABROOY" with "PERFORMANCE ELITE" beneath.
 * Both scale with the font size given in className (e.g. "text-[20px]").
 */
import { cn } from "@/lib/cn";

/** CL monogram inside a gold ring. */
export function Mark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <circle cx="32" cy="32" r="30" fill="none" stroke="var(--color-gold)" strokeWidth="1.6" />
      <circle cx="32" cy="32" r="26" fill="none" stroke="var(--color-gold)" strokeOpacity="0.35" strokeWidth="0.8" />
      <text
        x="32"
        y="41.5"
        textAnchor="middle"
        fill="currentColor"
        style={{ fontFamily: "var(--font-display)", fontSize: 27, fontWeight: 600, letterSpacing: "-0.5px", fontVariationSettings: '"opsz" 16' }}
      >
        CL
      </text>
    </svg>
  );
}

/** Full logo: monogram, name and "Performance Elite" line. */
export function Wordmark({ className, withMark = true }: { className?: string; withMark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.55em] leading-none", className)} aria-label="Chris Labrooy | Performance Elite" role="img">
      {withMark && <Mark className="h-[1.9em] w-[1.9em] shrink-0" />}
      <span aria-hidden className="flex flex-col items-start">
        <span className="whitespace-nowrap font-display font-semibold uppercase tracking-[0.14em]">Chris Labrooy</span>
        <span className="mt-[0.4em] whitespace-nowrap font-mono text-[0.42em] font-medium uppercase tracking-[0.46em] text-gold">
          Performance Elite
        </span>
      </span>
    </span>
  );
}
