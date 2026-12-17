/**
 * BUTTONS — the site's button styles in one place.
 * Variants: primary (gold), ghost (outline on dark), dark, outline-dark, text.
 * Sizes: sm, md, lg. Use <ButtonLink href="..."> for links that look like buttons.
 */
import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "primary" | "ghost" | "dark" | "outline-dark" | "text";
type Size = "md" | "lg" | "sm";

const base =
  "group inline-flex items-center justify-center gap-3 font-mono font-medium uppercase tracking-[0.2em] rounded-xs transition-[transform,background-color,color,border-color] duration-300 ease-out-expo hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-50 max-w-full text-center min-[400px]:whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary: "btn-sheen bg-[linear-gradient(135deg,#d9b974_0%,#c8a45c_45%,#a8863f_100%)] text-carbon shadow-[0_10px_30px_-12px_rgba(200,164,92,0.55)] hover:shadow-[0_16px_40px_-12px_rgba(200,164,92,0.7)]",
  ghost: "border border-gold/50 text-white backdrop-blur-sm hover:border-gold hover:bg-gold/10 hover:text-gold-soft",
  dark: "bg-carbon text-white hover:bg-graphite",
  "outline-dark": "border border-carbon text-carbon hover:bg-carbon hover:text-white",
  text: "text-gold hover:text-white px-0! hover:translate-y-0",
};

const sizes: Record<Size, string> = {
  sm: "text-[11px] px-4 py-3",
  md: "text-[12px] px-6 py-4",
  lg: "text-[13px] px-8 py-5",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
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
