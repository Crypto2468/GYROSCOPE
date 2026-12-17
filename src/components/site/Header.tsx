"use client";

/**
 * SITE HEADER — top navigation on every public page.
 * Desktop (≥1280px): logo, menu links, "Programmes" dropdown with photo preview,
 * and the Get started button. Smaller screens: logo + menu button that opens a
 * full-screen menu. The header turns solid after scrolling 80px.
 * EDIT HERE: menu links come from `site.nav` in src/content/site.ts.
 */
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Wordmark } from "@/components/ui/Logo";
import { buttonClass, Arrow } from "@/components/ui/Button";
import { programmes } from "@/content/programmes";
import { images } from "@/content/images";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [preview, setPreview] = useState(programmes[0].slug);
  const reduce = useReducedMotion();
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on navigation (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setMegaOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (menuOpen) menuButton.current?.focus();
        setMenuOpen(false);
        setMegaOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const closeMega = () => {
    closeTimer.current = setTimeout(() => setMegaOpen(false), 120);
  };

  const solid = scrolled || megaOpen || menuOpen;
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500",
          solid
            ? "border-b border-gold/15 bg-carbon/95 backdrop-blur-md"
            : "border-b border-white/10 bg-transparent",
        )}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-carbon"
        >
          Skip to content
        </a>
        <nav
          aria-label="Main"
          className="container-site flex h-[76px] items-center justify-between gap-3 sm:gap-6"
        >
          <Link href="/" className="text-white" aria-label="Performance Elite home">
            <Wordmark className="text-[15px] min-[360px]:text-[16px] min-[400px]:text-[17px] sm:text-[19px]" />
          </Link>

          <ul className="hidden items-center gap-9 whitespace-nowrap xl:flex">
            {site.nav.map((item) =>
              item.href === "/programmes" ? (
                <li
                  key={item.href}
                  onMouseEnter={openMega}
                  onMouseLeave={closeMega}
                  className="relative"
                >
                  <Link
                    href={item.href}
                    aria-expanded={megaOpen}
                    aria-controls="mega-programmes"
                    onFocus={openMega}
                    className={cn(
                      "label-mono flex items-center gap-2 py-7 text-[12px] tracking-[0.14em] transition-colors hover:text-white",
                      isActive(item.href) ? "text-white" : "text-ash",
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden
                      className={cn(
                        "text-[9px] transition-transform",
                        megaOpen && "rotate-180",
                      )}
                    >
                      ▼
                    </span>
                  </Link>
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "label-mono relative py-7 text-[12px] tracking-[0.14em] transition-colors hover:text-white",
                      isActive(item.href) ? "text-white" : "text-ash",
                    )}
                    aria-current={isActive(item.href) ? "page" : undefined}
                  >
                    {item.label}
                    {isActive(item.href) && (
                      <span className="absolute inset-x-0 bottom-5 h-px bg-gold" />
                    )}
                  </Link>
                </li>
              ),
            )}
          </ul>

          <div className="flex items-center gap-3">
            <span className="hidden sm:block">
              <Link
                href="/get-started"
                className={buttonClass("primary", "sm")}
              >
                Get started <Arrow />
              </Link>
            </span>
            <button
              ref={menuButton}
              type="button"
              className="flex h-11 w-11 flex-col items-center justify-center gap-[7px] border border-white/30 xl:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span
                className={cn(
                  "h-px w-5 bg-white transition-transform",
                  menuOpen && "translate-y-[4px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "h-px w-5 bg-white transition-transform",
                  menuOpen && "-translate-y-[4px] -rotate-45",
                )}
              />
            </button>
          </div>
        </nav>

        {/* Desktop mega panel for programmes */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              id="mega-programmes"
              initial={reduce ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              onMouseEnter={openMega}
              onMouseLeave={closeMega}
              className="absolute inset-x-0 top-full hidden border-b border-gold/15 bg-carbon shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] xl:block"
            >
              <div className="container-site grid grid-cols-12 gap-8 py-10">
                <div className="col-span-7">
                  <p className="label-mono mb-6 flex items-center text-steel">
                    <span className="text-gold">02</span>
                    <span aria-hidden className="mx-3 inline-block h-px w-8 bg-gold/60" />
                    Programmes
                  </p>
                  <ul className="grid grid-cols-2 gap-x-8">
                    {programmes.map((p, i) => (
                      <li key={p.slug}>
                        <Link
                          href={`/programmes/${p.slug}`}
                          onMouseEnter={() => setPreview(p.slug)}
                          onFocus={() => {
                            openMega();
                            setPreview(p.slug);
                          }}
                          onBlur={closeMega}
                          className="group flex items-center gap-4 border-b border-graphite py-5"
                        >
                          <span
                            className={cn(
                              "font-mono text-[12px]",
                              preview === p.slug ? "text-gold" : "text-slate",
                            )}
                          >
                            0{i + 1}
                          </span>
                          <span
                            className={cn(
                              "whitespace-nowrap font-display text-[clamp(17px,1.5vw,22px)] font-semibold uppercase leading-none tracking-[0.03em] transition-colors group-hover:text-white",
                              preview === p.slug ? "text-white" : "text-ash",
                            )}
                          >
                            {p.name}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/programmes"
                    className={buttonClass("text", "sm", "mt-6")}
                  >
                    Compare all programmes <Arrow />
                  </Link>
                </div>
                <div className="relative col-span-5 aspect-[16/10] overflow-hidden bg-charcoal">
                  <Image
                    src={images.programmes[preview]}
                    alt=""
                    fill
                    sizes="40vw"
                    className="object-cover grayscale"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-carbon/90 to-transparent p-6">
                    <p className="max-w-sm text-[15px] leading-relaxed text-ash">
                      {programmes.find((p) => p.slug === preview)?.summary}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile menu. Rendered OUTSIDE <header> on purpose: the header's
          backdrop blur would otherwise trap this fixed panel inside the
          76px-tall header, so it would open with zero height on phones. */}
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
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 bottom-0 top-[76px] z-40 overflow-y-auto overscroll-contain bg-carbon xl:hidden"
          >
            <div className="container-site flex min-h-full flex-col justify-between gap-12 py-10">
              <ul className="flex flex-col">
                {[
                  { label: "Home", href: "/" },
                  ...site.nav,
                  { label: "Get started", href: "/get-started" },
                ].map((item, i) => (
                  <li key={item.href} className="border-b border-graphite">
                    <Link
                      href={item.href}
                      className="flex items-baseline gap-5 py-4 sm:py-5"
                      aria-current={pathname === item.href ? "page" : undefined}
                    >
                      <span className="font-mono text-[12px] text-gold">
                        0{i + 1}
                      </span>
                      <span className="font-display text-[28px] font-medium leading-none min-[380px]:text-[31px] sm:text-[40px]">
                        {item.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="space-y-2 text-[15px] text-ash">
                <p>{site.contact.phone}</p>
                <p>{site.contact.email}</p>
                <p className="text-steel">{site.contact.address}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
