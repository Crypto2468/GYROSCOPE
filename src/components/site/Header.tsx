"use client";

/**
 * SITE HEADER — top navigation on every public page.
 * Desktop (≥1280px): logo, menu links, a "Programmes" dropdown and the Get
 * started button. Smaller screens: logo + menu button that opens a full-screen
 * menu. The bar is transparent over the top of a page and turns solid black
 * once you scroll.
 * EDIT HERE: menu links come from `site.nav` in src/content/site.ts.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Wordmark } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";
import { programmes } from "@/content/programmes";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const reduce = useReducedMotion();
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) {
        menuButton.current?.focus();
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const solid = scrolled || menuOpen;
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300",
          solid ? "border-bone/10 bg-carbon/95 backdrop-blur-sm" : "border-transparent bg-transparent",
        )}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-carbon"
        >
          Skip to content
        </a>
        <nav aria-label="Main" className="container-site flex h-[72px] items-center justify-between gap-4">
          <Link href="/" className="text-bone">
            <Wordmark className="text-[14px] min-[380px]:text-[15px] sm:text-[17px]" />
          </Link>

          <ul className="hidden items-center gap-9 whitespace-nowrap xl:flex">
            {site.nav.map((item) =>
              item.href === "/programmes" ? (
                <li key={item.href} className="group relative">
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={cn(
                      "nav-link flex items-center gap-2 py-6 text-[12.5px] font-medium uppercase tracking-[0.16em] transition-colors hover:text-gold",
                      isActive(item.href) ? "text-gold" : "text-bone",
                    )}
                  >
                    {item.label}
                    <svg aria-hidden viewBox="0 0 10 6" className="h-1.5 w-2.5 transition-transform group-hover:rotate-180 group-focus-within:rotate-180">
                      <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                  </Link>
                  {/* Dropdown: opens on hover and on keyboard focus, no script needed. */}
                  <div className="invisible absolute left-1/2 top-full w-[620px] -translate-x-1/2 translate-y-1 opacity-0 transition-[opacity,visibility,transform] duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <div className="border border-bone/10 bg-carbon p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]">
                      <ul className="grid grid-cols-2">
                        {programmes.map((p) => (
                          <li key={p.slug}>
                            <Link href={`/programmes/${p.slug}`} className="block px-5 py-4 transition-colors hover:bg-charcoal">
                              <span className="block font-display text-[19px] leading-tight text-bone">{p.name}</span>
                              <span className="mt-1 block text-[13px] text-steel">{p.meta}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className="border-t border-bone/10 px-5 pb-2 pt-4">
                        <Link href="/programmes" className="link-line">
                          Compare all programmes <span aria-hidden>→</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "nav-link py-6 text-[12.5px] font-medium uppercase tracking-[0.16em] transition-colors hover:text-gold",
                      isActive(item.href) ? "text-gold" : "text-bone",
                    )}
                    aria-current={isActive(item.href) ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>

          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
              <Link href="/get-started" className={buttonClass("primary", "sm")}>
                Get started
              </Link>
            </span>
            <button
              ref={menuButton}
              type="button"
              className="flex h-11 w-11 flex-col items-center justify-center gap-[7px] xl:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span className={cn("h-px w-6 bg-bone transition-transform duration-300", menuOpen && "translate-y-[4px] rotate-45")} />
              <span className={cn("h-px w-6 bg-bone transition-transform duration-300", menuOpen && "-translate-y-[4px] -rotate-45")} />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu. Rendered OUTSIDE <header> on purpose: the header's
          backdrop blur would otherwise trap this fixed panel inside the
          72px-tall header, so it would open with zero height on phones. */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto overscroll-contain bg-carbon xl:hidden"
          >
            <div className="container-site flex min-h-full flex-col justify-between gap-10 py-8">
              <ul className="flex flex-col">
                {[{ label: "Home", href: "/" }, ...site.nav].map((item, n) => (
                  <li key={item.href} style={{ "--i": n } as React.CSSProperties} className="enter border-b border-bone/10">
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center justify-between py-[18px] font-display text-[30px] leading-none sm:text-[38px]",
                        pathname === item.href ? "text-gold" : "text-bone",
                      )}
                      aria-current={pathname === item.href ? "page" : undefined}
                    >
                      {item.label}
                      <span aria-hidden className="text-[18px] text-steel">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="enter" style={{ "--i": 7 } as React.CSSProperties}>
                <Link href="/get-started" className={buttonClass("primary", "lg", "w-full")}>
                  Get started
                </Link>
                <div className="mt-8 space-y-1.5 text-[15px] text-ash">
                  <p>{site.contact.phone}</p>
                  <p>{site.contact.email}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
