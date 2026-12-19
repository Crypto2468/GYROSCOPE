import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * Scroll reveal. Marks a block so it eases in as it enters the screen (see
 * "MOTION SYSTEM" in globals.css; <MotionRoot /> does the watching).
 *   variant "up"    text block: lifts and fades in (default)
 *   variant "fade"  opacity only, for large quiet blocks
 *   variant "image" a photograph fades in and settles; put it on the wrapper
 *   index           position in a group (0-6): staggers siblings by 80ms each
 * Use it on a block or on the items of a list, not on everything inside.
 * Server component: it renders plain HTML, so content is always in the page.
 */
export function Reveal({
  children,
  className,
  id,
  as: Comp = "div",
  variant = "up",
  index = 0,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  as?: ElementType;
  variant?: "up" | "fade" | "image";
  index?: number;
}) {
  const style = index > 0 ? ({ "--i": Math.min(index, 6) } as CSSProperties) : undefined;
  return (
    <Comp id={id} data-reveal={variant} style={style} className={className}>
      {children}
    </Comp>
  );
}
