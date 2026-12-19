/**
 * PROGRAMMES PAGE (/programmes)
 * Lists all six programmes with description, benefits, who it's for, duration,
 * format and a "Start" button, followed by a comparison table.
 * EDIT HERE: programme details live in src/content/programmes.ts (one place
 * for this page, the home page, the menu and each programme's own page).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { CtaBand } from "@/components/site/CtaBand";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { programmes } from "@/content/programmes";
import { images } from "@/content/images";

export const metadata: Metadata = {
  title: "Programmes",
  description:
    "Personal training, strength training, weight management, body transformation, nutrition guidance and fitness coaching. Six ways to train with Performance Elite.",
};

export default function ProgrammesPage() {
  return (
    <>
      <PageHero
        label="Programmes"
        lines={["Six ways", "to train."]}
        intro="Every programme uses the same method: assess, build, load, sustain. Choose the format and focus that fit your goal, and we’ll do the rest."
        image={images.method}
        position="center 35%"
      />

      {/* Sticky in-page index */}
      <nav aria-label="Programmes on this page" className="sticky top-[72px] z-30 border-b border-bone/10 bg-carbon/95 backdrop-blur-sm">
        <ul className="container-site flex gap-8 overflow-x-auto [scrollbar-width:none]">
          {programmes.map((p) => (
            <li key={p.slug} className="shrink-0">
              <a href={`#${p.slug}`} className="flex min-h-12 items-center text-[12px] font-medium uppercase tracking-[0.16em] text-ash transition-colors hover:text-gold">
                {p.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* ═════ ONE BLOCK PER PROGRAMME (content from src/content/programmes.ts) ═════ */}
      {programmes.map((p, i) => (
        <section key={p.slug} id={p.slug} aria-labelledby={`${p.slug}-title`} className="scroll-mt-28 border-b rule last:border-b-0">
          <div className="container-site grid grid-cols-1 gap-x-16 gap-y-10 py-[clamp(56px,7vw,104px)] lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="label-mono text-gold">
                {String(i + 1).padStart(2, "0")} · {p.meta}
              </p>
              <h2 id={`${p.slug}-title`} className="t-h1 mt-4 text-[clamp(36px,4.6vw,64px)]">
                {p.name}
              </h2>
              <Reveal variant="image" index={1} className="relative mt-8 aspect-[4/3] overflow-hidden bg-charcoal">
                <Photo
                  src={images.programmes[p.slug]}
                  alt={`${p.name} at Performance Elite`}
                  fill
                  sizes="(min-width:1024px) 40vw, 100vw"
                  keepColor={p.slug === "nutrition-guidance"}
                />
              </Reveal>
            </Reveal>
            <Reveal index={1} className="lg:col-span-6 lg:col-start-7 lg:pt-10">
              <p className="t-lead text-bone/90">{p.description}</p>
              <dl className="mt-8 grid grid-cols-2 gap-x-8 border-t rule pt-6 text-[15px]">
                <div>
                  <dt className="text-[12px] uppercase tracking-[0.16em] text-steel">Duration</dt>
                  <dd className="mt-1.5 text-bone">{p.duration}</dd>
                </div>
                <div>
                  <dt className="text-[12px] uppercase tracking-[0.16em] text-steel">Format</dt>
                  <dd className="mt-1.5 text-bone">{p.format}</dd>
                </div>
              </dl>
              <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 border-t rule pt-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-[12px] uppercase tracking-[0.16em] text-steel">Benefits</h3>
                  <ul className="mt-4 space-y-3 text-[15.5px] leading-snug text-ash">
                    {p.benefits.map((b) => (
                      <li key={b} className="flex gap-3">
                        <span aria-hidden className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-gold" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-[12px] uppercase tracking-[0.16em] text-steel">Who it’s for</h3>
                  <ul className="mt-4 space-y-3 text-[15.5px] leading-snug text-ash">
                    {p.audience.map((a) => (
                      <li key={a} className="flex gap-3">
                        <span aria-hidden className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-steel" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
                <ButtonLink href={`/get-started?programme=${p.slug}`} arrow className="w-full sm:w-auto">
                  Start {p.name}
                </ButtonLink>
                <ButtonLink href={`/programmes/${p.slug}`} variant="text">
                  Programme details
                </ButtonLink>
              </div>
            </Reveal>
          </div>
        </section>
      ))}

      {/* ═════ COMPARISON TABLE ═════ */}
      <section className="border-t rule bg-charcoal" aria-labelledby="compare">
        <div className="container-site section-y">
          <h2 id="compare" className="t-h2">
            Which programme <em>fits?</em>
          </h2>
          <Reveal className="relative mt-10 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b rule text-[12px] uppercase tracking-[0.16em] text-steel">
                  <th scope="col" className="py-4 pr-6 font-medium">Programme</th>
                  <th scope="col" className="py-4 pr-6 font-medium">Duration</th>
                  <th scope="col" className="py-4 pr-6 font-medium">Format</th>
                  <th scope="col" className="py-4 font-medium">
                    <span className="sr-only">Link</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {programmes.map((p) => (
                  <tr key={p.slug} className="border-b rule text-[15px] text-ash">
                    <th scope="row" className="py-5 pr-6 font-display text-[22px] font-medium leading-tight text-bone">
                      {p.name}
                    </th>
                    <td className="py-5 pr-6">{p.duration}</td>
                    <td className="py-5 pr-6">{p.format}</td>
                    <td className="py-5 text-right">
                      <Link href={`/programmes/${p.slug}`} className="link-line">
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      <CtaBand title="Not sure? Ask a coach." text="Tell us your goal and schedule. We’ll recommend the right programme at your free consultation." />
    </>
  );
}
