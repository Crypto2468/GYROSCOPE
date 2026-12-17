import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Gentle fade-and-lift as a block scrolls into view. Pure CSS (see ".reveal"
 * in globals.css): content is always in the page, never hidden by JavaScript,
 * and visitors who prefer reduced motion see no movement. Use it on a whole
 * section block, not on every item inside it.
 */
export function Reveal({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "section" | "article";
}) {
  const Comp = as;
  return <Comp className={cn("reveal", className)}>{children}</Comp>;
}
