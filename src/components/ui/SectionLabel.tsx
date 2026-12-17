/**
 * Small mono label above headings, e.g. "[02] — PROGRAMMES".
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
  const color = tone === "accent" ? "text-volt" : tone === "dark" ? "text-slate" : "text-steel";
  return (
    <p className={cn("label-mono", color, className)}>
      {index ? `[${index}] — ` : null}
      {children}
    </p>
  );
}
