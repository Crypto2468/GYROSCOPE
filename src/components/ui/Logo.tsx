import { cn } from "@/lib/cn";

/** The gimbal mark: ring, tilted orbit, vertical axis. */
export function Mark({
  className,
  ring = "currentColor",
  orbit = "var(--color-gold)",
  title,
}: {
  className?: string;
  ring?: string;
  orbit?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="-12 -16 24 32"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <circle cx="0" cy="0" r="9.5" fill="none" stroke={ring} strokeWidth="2.4" />
      <ellipse cx="0" cy="0" rx="9.5" ry="3.4" fill="none" stroke={orbit} strokeWidth="2" transform="rotate(-28)" />
      <line x1="0" y1="-15" x2="0" y2="15" stroke={ring} strokeWidth="2" />
    </svg>
  );
}

/** GYROSCOPE wordmark: the first O is replaced by the mark. */
export function Wordmark({ className, orbit }: { className?: string; orbit?: string }) {
  return (
    <span
      className={cn("inline-flex items-center font-display font-semibold uppercase leading-none tracking-[0.14em]", className)}
      aria-label="GYROSCOPE"
      role="img"
    >
      <span aria-hidden>GYR</span>
      <Mark className="mx-[0.04em] h-[1.15em] w-[0.86em]" orbit={orbit} />
      <span aria-hidden>SCOPE</span>
    </span>
  );
}
