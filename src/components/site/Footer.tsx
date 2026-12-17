/**
 * SITE FOOTER — newsletter sign-up, link columns (Explore, Programmes,
 * Contact, Follow), large wordmark and legal line.
 * EDIT HERE: contact details and social links come from src/content/site.ts;
 * programme links from src/content/programmes.ts.
 */
import Link from "next/link";
import { cacheLife } from "next/cache";
import { NewsletterForm } from "./NewsletterForm";
import { site } from "@/content/site";
import { programmes } from "@/content/programmes";

export function Footer() {
  return (
    <footer className="border-t border-graphite bg-charcoal">
      <div className="container-site pb-10 pt-24">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="display text-[24px] sm:text-[32px] leading-[1.05]">Training notes, once a fortnight.</p>
            <p className="mt-3 text-[15px] text-steel">Evidence-based advice from our coaches. No spam, unsubscribe any time.</p>
            <NewsletterForm className="mt-6" />
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 text-[15px] text-ash min-[360px]:grid-cols-2 sm:grid-cols-4 sm:gap-x-10 lg:col-span-8 lg:pl-10">
            <FooterCol title="Explore">
              <FooterLink href="/about">About</FooterLink>
              <FooterLink href="/programmes">Programmes</FooterLink>
              <FooterLink href="/personal-training">Personal training</FooterLink>
              <FooterLink href="/transformations">Transformations</FooterLink>
              <FooterLink href="/journal">Journal</FooterLink>
              <FooterLink href="/get-started">Get started</FooterLink>
            </FooterCol>
            <FooterCol title="Programmes">
              {programmes.map((p) => (
                <FooterLink key={p.slug} href={`/programmes/${p.slug}`}>
                  {p.name}
                </FooterLink>
              ))}
            </FooterCol>
            <FooterCol title="Contact">
              <address className="flex flex-col gap-3 not-italic">
                <span>{site.contact.address}</span>
                <a className="hover:text-white" href={`tel:${site.contact.phone.replace(/[^+\d]/g, "")}`}>
                  {site.contact.phone}
                </a>
                <a className="break-all hover:text-white" href={`mailto:${site.contact.email}`}>
                  {site.contact.email}
                </a>
                <span className="text-steel">{site.contact.hours}</span>
              </address>
            </FooterCol>
            <FooterCol title="Follow">
              {site.social.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  {s.label}
                </a>
              ))}
            </FooterCol>
          </div>
        </div>

        {/* Giant footer wordmark. Drawn as SVG text stretched to exactly the
            page width, so no letter is ever cut off at any screen size. */}
        <svg aria-hidden viewBox="0 0 1000 150" className="mt-24 block w-full select-none" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="footer-mark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4a3d29" />
              <stop offset="100%" stopColor="#14120f" />
            </linearGradient>
          </defs>
          <text
            x="0"
            y="132"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            fill="url(#footer-mark)"
            style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 168, fontVariationSettings: '"opsz" 16' }}
          >
            LABROOY
          </text>
        </svg>
        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-graphite pt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-steel sm:flex-row">
          <span>© <Year /> Chris Labrooy | Performance Elite. All rights reserved.</span>
          <span className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <span>Results vary between individuals</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 [overflow-wrap:anywhere]">
      <span className="label-mono mb-1 text-[11px] text-steel">{title}</span>
      {children}
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="transition-colors hover:text-white">
      {children}
    </Link>
  );
}

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
