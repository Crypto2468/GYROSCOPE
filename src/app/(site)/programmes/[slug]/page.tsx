/**
 * SINGLE PROGRAMME PAGE (/programmes/<slug>, e.g. /programmes/strength-training)
 * One page is generated per entry in src/content/programmes.ts: overview,
 * sample week, related story, FAQ and a link to the next programme.
 * EDIT HERE: change the content in src/content/programmes.ts, not in this file.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { CtaBand } from "@/components/site/CtaBand";
import { ButtonLink } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Photo } from "@/components/ui/Photo";
import { programmes, getProgramme } from "@/content/programmes";
import { stories } from "@/content/stories";
import { images } from "@/content/images";

export function generateStaticParams() {
  return programmes.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/programmes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProgramme(slug);
  if (!p) return {};
  return { title: p.name, description: p.summary };
}

export default async function ProgrammePage({ params }: PageProps<"/programmes/[slug]">) {
  const { slug } = await params;
  const p = getProgramme(slug);
  if (!p) notFound();
  const idx = programmes.findIndex((x) => x.slug === p.slug);
  const next = programmes[(idx + 1) % programmes.length];
  const related = stories.filter((s) => s.programme === p.name).concat(stories).slice(0, 1)[0];

  return (
    <>
      <PageHero
        label={`Programme 0${idx + 1} · ${p.meta}`}
        lines={p.name.split(" ")}
        intro={p.summary}
        image={images.programmes[p.slug]}
      >
        <div className="mt-10 flex flex-wrap gap-3.5">
          <ButtonLink href={`/get-started?programme=${p.slug}`} size="lg" arrow>
            Get started
          </ButtonLink>
          <ButtonLink href="/programmes" variant="ghost" size="lg">
            All programmes
          </ButtonLink>
        </div>
      </PageHero>

      {/* ═════ OVERVIEW — description, benefits, who it's for ═════ */}
      <section className="on-light bg-fog text-carbon" aria-labelledby="overview">
        <div className="container-site section-y grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionLabel index="01" tone="dark">Overview</SectionLabel>
            <h2 id="overview" className="display mt-6 text-[clamp(26px,4.6vw,72px)]">What you get</h2>
            <p className="mt-6 text-[16px] sm:text-[18px] leading-relaxed text-iron">{p.description}</p>
            <dl className="mt-10 grid grid-cols-2 border-t border-carbon/20 font-mono text-[12px] uppercase tracking-[0.12em]">
              <div className="border-b border-carbon/20 py-4 pr-4">
                <dt className="text-slate">Duration</dt>
                <dd className="mt-1.5">{p.duration}</dd>
              </div>
              <div className="border-b border-carbon/20 py-4 pl-4">
                <dt className="text-slate">Format</dt>
                <dd className="mt-1.5">{p.format}</dd>
              </div>
            </dl>
          </div>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:col-span-5 lg:col-start-8">
            <div>
              <h3 className="label-mono">Benefits</h3>
              <ul className="mt-5 space-y-4 text-[16px] sm:text-[17px] leading-snug text-iron">
                {p.benefits.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span aria-hidden className="text-carbon">+</span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="label-mono">Who it’s for</h3>
              <ul className="mt-5 space-y-4 text-[16px] sm:text-[17px] leading-snug text-iron">
                {p.audience.map((a) => (
                  <li key={a} className="flex gap-3">
                    <span aria-hidden className="text-slate">—</span>
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ═════ SAMPLE WEEK ═════ */}
      <section className="bg-carbon" aria-labelledby="week">
        <div className="container-site section-y">
          <SectionLabel index="02">A typical week</SectionLabel>
          <h2 id="week" className="display mt-6 text-[clamp(26px,4.6vw,72px)]">What a week looks like</h2>
          <ol className="mt-12 grid grid-cols-1 gap-px bg-graphite sm:grid-cols-2 lg:grid-cols-3">
            {p.week.map((d, i) => (
              <Reveal as="li" key={i} delay={i * 0.05} className="bg-carbon p-7">
                <p className="font-mono text-[13px] uppercase tracking-[0.14em] text-gold">{d.day}</p>
                <p className="mt-3 font-display text-[24px] sm:text-[30px] font-semibold uppercase leading-none">{d.focus}</p>
              </Reveal>
            ))}
          </ol>
          <p className="mt-6 text-[14px] text-steel">Sample week. Your coach adapts the schedule to your goal, experience and availability.</p>
        </div>
      </section>

      {related && (
        /* ═════ RELATED STORY ═════ */
        <section className="bg-charcoal" aria-labelledby="related-story">
          <div className="container-site section-y grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="relative aspect-[4/3] overflow-hidden bg-graphite">
              <Photo src={related.after} alt={`${related.name} sample result`} fill sizes="(min-width:1024px) 45vw, 100vw" />
            </div>
            <div>
              <DemoBadge />
              <h2 id="related-story" className="display mt-6 text-[clamp(26px,4.6vw,72px)]">{related.name}</h2>
              <p className="label-mono mt-3 text-steel">{related.programme} · {related.weeks} weeks</p>
              <blockquote className="mt-6 text-[20px] leading-normal">“{related.quote}”</blockquote>
              <ButtonLink href={`/transformations/${related.slug}`} variant="text" size="sm" arrow className="mt-6">
                Read the story
              </ButtonLink>
            </div>
          </div>
        </section>
      )}

      {/* ═════ FAQ ═════ */}
      <section className="on-light bg-white text-carbon" aria-labelledby="faq">
        <div className="container-site section-y grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionLabel index="03" tone="dark">Questions</SectionLabel>
            <h2 id="faq" className="display mt-6 text-[clamp(26px,4.6vw,72px)]">FAQ</h2>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            {p.faq.map((f) => (
              <details key={f.q} className="group border-t border-carbon py-6 last:border-b">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-[22px] sm:text-[28px] font-semibold uppercase leading-tight">
                  {f.q}
                  <span aria-hidden className="font-mono text-[20px] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 max-w-2xl text-[16px] sm:text-[17px] leading-relaxed text-iron">{f.a}</p>
              </details>
            ))}
            <Link href={`/programmes/${next.slug}`} className="group mt-14 flex items-baseline justify-between gap-6 border-t-2 border-carbon pt-6">
              <span className="label-mono text-slate">Next programme</span>
              <span className="min-w-0 text-right font-display text-[clamp(20px,3.4vw,52px)] font-semibold uppercase leading-none">
                {next.name} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-2">→</span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      <CtaBand title={`Start ${p.name.toLowerCase()}.`} />
    </>
  );
}

// Detail pages are prerendered from generateStaticParams; unknown slugs
// must resolve to a real 404 before streaming, so the route blocks.
export const instant = false;
