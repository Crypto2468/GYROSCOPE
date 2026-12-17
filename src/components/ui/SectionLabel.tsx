/**
 * Small spaced-out label above a heading. Used sparingly: only where a
 * heading needs a short category, not on every section.
 */
import { cn } from "@/lib/cn";

export function SectionLabel({
  children,
  className,
  tone = "muted",
}: {
  /** Kept for older call sites; no longer shown. */
  index?: string;
  children: React.ReactNode;
  className?: string;
  tone?: "muted" | "accent" | "dark";
}) {
  return <p className={cn("label-mono", tone === "accent" ? "text-gold" : "text-steel", className)}>{children}</p>;
}
