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
import { Faq } from "@/components/site/Faq";
import { CtaBand } from "@/components/site/CtaBand";
import { ButtonLink } from "@/components/ui/Button";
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
        label={`Programme ${String(idx + 1).padStart(2, "0")} · ${p.meta}`}
        lines={p.name.split(" ")}
        intro={p.summary}
        image={images.programmes[p.slug]}
      >
        <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <ButtonLink href={`/get-started?programme=${p.slug}`} size="lg" arrow className="w-full sm:w-auto">
            Get started
          </ButtonLink>
          <ButtonLink href="/programmes" variant="text">
            All programmes
          </ButtonLink>
        </div>
      </PageHero>

      {/* ═════ OVERVIEW — description, facts, benefits, who it's for ═════ */}
      <section className="section-y" aria-labelledby="overview">
        <div className="container-site grid grid-cols-1 gap-x-20 gap-y-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <h2 id="overview" className="t-h2">
              What you <em>get.</em>
            </h2>
            <p className="t-lead mt-6 text-bone/90">{p.description}</p>
            <dl className="mt-9 grid grid-cols-2 gap-x-8 border-t rule pt-6 text-[15px]">
              <div>
                <dt className="text-[12px] uppercase tracking-[0.16em] text-steel">Duration</dt>
                <dd className="mt-1.5 text-bone">{p.duration}</dd>
              </div>
              <div>
                <dt className="text-[12px] uppercase tracking-[0.16em] text-steel">Format</dt>
                <dd className="mt-1.5 text-bone">{p.format}</dd>
              </div>
            </dl>
          </Reveal>
          <Reveal index={1} className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-5 lg:col-start-8 lg:pt-3">
            <div>
              <h3 className="text-[12px] uppercase tracking-[0.16em] text-steel">Benefits</h3>
              <ul className="mt-5 space-y-4 text-[16px] leading-snug text-ash">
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
              <ul className="mt-5 space-y-4 text-[16px] leading-snug text-ash">
                {p.audience.map((a) => (
                  <li key={a} className="flex gap-3">
                    <span aria-hidden className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-steel" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═════ SAMPLE WEEK ═════ */}
      <section className="border-t rule bg-charcoal" aria-labelledby="week">
        <div className="container-site section-y">
          <h2 id="week" className="t-h2">
            What a week <em>looks like.</em>
          </h2>
          <ol className="mt-[clamp(32px,4vw,56px)] border-b rule">
            {p.week.map((d, i) => (
              <Reveal as="li" key={i} index={i} className="grid grid-cols-[88px_1fr] items-baseline gap-x-6 border-t rule py-5 sm:grid-cols-[140px_1fr]">
                <span className="text-[13px] uppercase tracking-[0.16em] text-gold">{d.day}</span>
                <span className="font-display text-[clamp(20px,2.2vw,28px)] leading-snug text-bone">{d.focus}</span>
              </Reveal>
            ))}
          </ol>
          <p className="mt-5 text-[14px] text-steel">Sample week. Your coach adapts the schedule to your goal, experience and availability.</p>
        </div>
      </section>

      {related && (
        /* ═════ RELATED STORY ═════ */
        <section className="section-y" aria-labelledby="related-story">
          <div className="container-site grid grid-cols-1 items-center gap-x-20 gap-y-10 lg:grid-cols-12">
            <Reveal variant="image" className="relative aspect-[4/3] overflow-hidden bg-charcoal lg:col-span-6">
              <Photo src={related.after} alt={`${related.name} sample result`} fill sizes="(min-width:1024px) 46vw, 100vw" />
            </Reveal>
            <Reveal index={1} className="lg:col-span-5 lg:col-start-8">
              <DemoBadge />
              <h2 id="related-story" className="t-h2 mt-5">{related.name}</h2>
              <p className="mt-2 text-[14px] text-steel">{related.programme} · {related.weeks} weeks</p>
              <blockquote className="t-quote mt-6 text-[clamp(22px,2.2vw,30px)]">“{related.quote}”</blockquote>
              <ButtonLink href={`/transformations/${related.slug}`} variant="text" arrow className="mt-8">
                Read the story
              </ButtonLink>
            </Reveal>
          </div>
        </section>
      )}

      {/* ═════ FAQ ═════ */}
      <section className="border-t rule" aria-labelledby="faq">
        <div className="container-site section-y grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-12">
          <h2 id="faq" className="t-h2 lg:col-span-4">Questions</h2>
          <div className="lg:col-span-7 lg:col-start-6">
            <Faq items={p.faq} />
            <Link href={`/programmes/${next.slug}`} className="group mt-14 flex items-baseline justify-between gap-6">
              <span className="text-[12px] uppercase tracking-[0.16em] text-steel">Next programme</span>
              <span className="t-h2 min-w-0 text-right text-[clamp(22px,3vw,40px)] transition-colors group-hover:text-gold">
                {next.name} <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1.5">→</span>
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
