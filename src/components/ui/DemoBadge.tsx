/**
 * "Demonstration content" note used on sample transformations/testimonials.
 * Plain text, not a badge. Remove it once real client stories are in place.
 */
import { cn } from "@/lib/cn";

export function DemoBadge({ className }: { className?: string; onLight?: boolean }) {
  return (
    <span
      className={cn("label-mono inline-flex items-center gap-2.5 text-[11px] text-steel", className)}
      title="Sample content shown until real client stories are added"
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-gold" />
      Demonstration content
    </span>
  );
}
