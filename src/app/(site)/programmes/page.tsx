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
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { programmes } from "@/content/programmes";
import { images } from "@/content/images";
import { cn } from "@/lib/cn";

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
      />

      {/* Sticky in-page index */}
      <nav aria-label="Programmes on this page" className="sticky top-[76px] z-30 border-b border-graphite bg-carbon/95 backdrop-blur">
        <ul className="container-site flex gap-7 overflow-x-auto py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ash [scrollbar-width:none]">
          {programmes.map((p, i) => (
            <li key={p.slug} className="shrink-0">
              <a href={`#${p.slug}`} className="hover:text-gold">
                <span className="text-slate">0{i + 1}</span> {p.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {programmes.map((p, i) => {
        const light = i % 2 === 1;
        return (
          /* ═════ ONE BLOCK PER PROGRAMME (content from src/content/programmes.ts) ═════ */
          <section
            key={p.slug}
            id={p.slug}
            aria-labelledby={`${p.slug}-title`}
            className={cn("scroll-mt-36", light ? "on-light bg-fog text-carbon" : "bg-carbon")}
          >
            <div className="container-site section-y grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              <div className={cn("lg:col-span-6", light && "lg:order-2")}>
                <div className={cn("relative aspect-[4/5] overflow-hidden lg:sticky lg:top-40", light ? "bg-graphite" : "bg-charcoal")}>
                  <Photo
                    src={images.programmes[p.slug]}
                    alt={`${p.name} at Performance Elite`}
                    fill
                    sizes="(min-width:1024px) 45vw, 100vw"
                    keepColor={p.slug === "nutrition-guidance"}
                  />
                </div>
              </div>
              <div className={cn("lg:col-span-6", light && "lg:order-1")}>
                <Reveal>
                  <p className={cn("label-mono", light ? "text-slate" : "text-gold")}>
                    0{i + 1} / 0{programmes.length} · {p.meta}
                  </p>
                  <h2 id={`${p.slug}-title`} className="display mt-5 text-[min(56px,calc((100vw_-_40px)/12))] md:text-[clamp(26px,3.3vw,52px)]">
                    {p.name}
                  </h2>
                  <p className={cn("mt-6 text-[16px] sm:text-[18px] leading-relaxed", light ? "text-iron" : "text-ash")}>{p.description}</p>
                </Reveal>

                <dl className={cn("mt-10 grid grid-cols-2 border-t font-mono text-[12px] uppercase tracking-[0.12em]", light ? "border-carbon/20" : "border-graphite")}>
                  <div className={cn("border-b py-4 pr-4", light ? "border-carbon/20" : "border-graphite")}>
                    <dt className={light ? "text-slate" : "text-steel"}>Duration</dt>
                    <dd className="mt-1.5">{p.duration}</dd>
                  </div>
                  <div className={cn("border-b py-4 pl-4", light ? "border-carbon/20" : "border-graphite")}>
                    <dt className={light ? "text-slate" : "text-steel"}>Format</dt>
                    <dd className="mt-1.5">{p.format}</dd>
                  </div>
                </dl>

                <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2">
                  <div>
                    <h3 className="label-mono">Benefits</h3>
                    <ul className="mt-4 space-y-3 text-[16px] leading-snug">
                      {p.benefits.map((b) => (
                        <li key={b} className="flex gap-3">
                          <span aria-hidden className={light ? "text-carbon" : "text-gold"}>+</span>
                          <span className={light ? "text-iron" : "text-ash"}>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="label-mono">Who it’s for</h3>
                    <ul className="mt-4 space-y-3 text-[16px] leading-snug">
                      {p.audience.map((a) => (
                        <li key={a} className="flex gap-3">
                          <span aria-hidden className={light ? "text-slate" : "text-steel"}>—</span>
                          <span className={light ? "text-iron" : "text-ash"}>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-12 flex flex-wrap gap-3.5">
                  <ButtonLink href={`/get-started?programme=${p.slug}`} variant={light ? "dark" : "primary"} arrow>
                    Start {p.name}
                  </ButtonLink>
                  <ButtonLink href={`/programmes/${p.slug}`} variant={light ? "outline-dark" : "ghost"}>
                    Programme details
                  </ButtonLink>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* Comparison */}
      {/* ═════ COMPARISON TABLE ═════ */}
      <section className="bg-charcoal" aria-labelledby="compare">
        <div className="container-site section-y">
          <p className="label-mono text-steel">Compare</p>
          <h2 id="compare" className="display mt-6 text-[clamp(26px,5.4vw,84px)]">
            Which programme fits?
          </h2>
          <div className="relative mt-12 overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-graphite font-mono text-[11px] uppercase tracking-[0.16em] text-steel">
                  <th scope="col" className="py-4 pr-6 font-normal">Programme</th>
                  <th scope="col" className="py-4 pr-6 font-normal">Duration</th>
                  <th scope="col" className="py-4 pr-6 font-normal">Format</th>
                  <th scope="col" className="py-4 font-normal">
                    <span className="sr-only">Link</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {programmes.map((p) => (
                  <tr key={p.slug} className="border-b border-graphite text-[15px] text-ash">
                    <th scope="row" className="py-5 pr-6 font-display text-[26px] font-semibold uppercase leading-none text-white">
                      {p.name}
                    </th>
                    <td className="py-5 pr-6">{p.duration}</td>
                    <td className="py-5 pr-6">{p.format}</td>
                    <td className="py-5 text-right">
                      <Link href={`/programmes/${p.slug}`} className="label-mono text-[11px] text-gold hover:text-white">
                        Details →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <CtaBand title="Not sure? Ask a coach." text="Tell us your goal and schedule. We’ll recommend the right programme at your free consultation." />
    </>
  );
}
