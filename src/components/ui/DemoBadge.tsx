/**
 * "Demonstration content" label used on sample transformations/testimonials.
 * Remove it once real client stories are in place.
 */
import { cn } from "@/lib/cn";

export function DemoBadge({ className, onLight = false }: { className?: string; onLight?: boolean }) {
  return (
    <span
      className={cn(
        "inline-block rounded-xs px-3 py-2 font-mono text-[11px] uppercase tracking-[0.18em]",
        onLight ? "bg-carbon text-volt" : "border border-volt text-volt",
        className,
      )}
      title="Sample content shown until real client stories are added"
    >
      Demonstration content
    </span>
  );
}
