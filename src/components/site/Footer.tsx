/**
 * SITE FOOTER — newsletter sign-up, link columns (Explore, Programmes,
 * Contact, Follow) and legal line.
 * EDIT HERE: contact details and social links come from src/content/site.ts;
 * programme links from src/content/programmes.ts.
 */
import Link from "next/link";
import { cacheLife } from "next/cache";
import { NewsletterForm } from "./NewsletterForm";
import { Wordmark } from "@/components/ui/Logo";
import { site } from "@/content/site";
import { programmes } from "@/content/programmes";

export function Footer() {
  return (
    <footer className="border-t rule bg-carbon">
      <div className="container-site pb-10 pt-[clamp(64px,8vw,112px)]">
        <div className="grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="t-h2 max-w-[10em]">Training notes, once a fortnight.</p>
            <p className="mt-4 max-w-[26em] text-[15px] text-steel">Evidence-based advice from our coaches. No spam, unsubscribe any time.</p>
            <NewsletterForm className="mt-8 max-w-[440px]" />
          </div>
          <div className="grid grid-cols-1 gap-x-8 gap-y-10 text-[15px] text-ash min-[420px]:grid-cols-2 sm:grid-cols-[1fr_1.15fr_1.5fr_0.8fr] lg:col-span-7">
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
                <a className="transition-colors hover:text-gold" href={`tel:${site.contact.phone.replace(/[^+\d]/g, "")}`}>
                  {site.contact.phone}
                </a>
                <a className="transition-colors hover:text-gold" href={`mailto:${site.contact.email}`}>
                  {site.contact.email}
                </a>
                <span className="text-steel">{site.contact.hours}</span>
              </address>
            </FooterCol>
            <FooterCol title="Follow">
              {site.social.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold">
                  {s.label}
                </a>
              ))}
            </FooterCol>
          </div>
        </div>

        <div className="mt-[clamp(56px,7vw,96px)] flex flex-col gap-6 border-t rule pt-8 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="text-bone">
            <Wordmark className="text-[14px]" />
          </Link>
          <div className="flex flex-col gap-3 text-[13px] text-steel sm:items-end">
            <span className="flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/privacy" className="transition-colors hover:text-bone">Privacy</Link>
              <Link href="/terms" className="transition-colors hover:text-bone">Terms</Link>
              <Link href="/admin/login" className="transition-colors hover:text-bone">Admin login</Link>
              <span>Results vary between individuals</span>
            </span>
            <span>© <Year /> Chris Labrooy | Performance Elite. All rights reserved.</span>
          </div>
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
    <Link href={href} className="transition-colors hover:text-gold">
      {children}
    </Link>
  );
}

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
