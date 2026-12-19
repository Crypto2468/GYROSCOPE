/**
 * BUTTONS — the site's button styles in one place.
 * Variants: primary (solid gold, the one main action on a screen), ghost
 * (thin outline), dark, outline-dark, text (underlined link).
 * Sizes: sm, md, lg. All are at least 44px tall for touch.
 * Use <ButtonLink href="..."> for links that look like buttons.
 */
import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "primary" | "ghost" | "dark" | "outline-dark" | "text";
type Size = "md" | "lg" | "sm";

const base =
  "group inline-flex items-center justify-center gap-3 font-sans font-medium uppercase tracking-[0.16em] transition-[background-color,color,border-color,transform] duration-300 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50 max-w-full text-center";

const variants: Record<Variant, string> = {
  primary: "bg-gold text-carbon hover:bg-gold-soft",
  ghost: "border border-bone/30 text-bone hover:border-gold hover:text-gold",
  dark: "bg-carbon text-bone hover:bg-graphite",
  "outline-dark": "border border-bone/30 text-bone hover:border-gold hover:text-gold",
  text: "link-line px-0! py-1.5! tracking-[0.18em]",
};

const sizes: Record<Size, string> = {
  sm: "min-h-11 px-5 text-[11.5px]",
  md: "min-h-[52px] px-7 text-[12.5px]",
  lg: "min-h-14 px-9 text-[13px]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], variant === "text" ? "text-[12.5px]" : sizes[size], className);
}

export function Arrow({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-block transition-transform duration-300 group-hover:translate-x-1", className)}>
      →
    </span>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  arrow = false,
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)}>
      {children}
      {arrow && <Arrow />}
    </Link>
  );
}
