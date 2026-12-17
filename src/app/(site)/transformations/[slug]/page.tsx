/**
 * SINGLE STORY PAGE (/transformations/<slug>)
 * Generated from each entry in src/content/stories.ts: before/after slider,
 * results, week-by-week journey and quote.
 * EDIT HERE: change the content in src/content/stories.ts.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/site/CtaBand";
import { BeforeAfter } from "@/components/site/BeforeAfter";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { stories, getStory } from "@/content/stories";

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/transformations/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getStory(slug);
  return s ? { title: `${s.name}: ${s.goal}`, description: s.summary } : {};
}

export default async function StoryPage({ params }: PageProps<"/transformations/[slug]">) {
  const { slug } = await params;
  const s = getStory(slug);
  if (!s) notFound();
  const next = stories[(stories.indexOf(s) + 1) % stories.length];

  return (
    <>
      {/* ═════ STORY HERO ═════ */}
      <section className="bg-carbon pb-16 pt-36 sm:pt-44">
        <div className="container-site">
          <nav aria-label="Breadcrumb" className="font-mono text-[11px] uppercase tracking-[0.16em] text-steel">
            <Link href="/transformations" className="hover:text-white">Transformations</Link> / <span className="text-ash">{s.name}</span>
          </nav>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <h1 className="display text-[clamp(38px,10vw,150px)] leading-[0.86]">{s.name}</h1>
            <DemoBadge />
          </div>
          <dl className="mt-10 grid grid-cols-2 border-t border-graphite font-mono text-[12px] uppercase tracking-[0.12em] md:grid-cols-4">
            {[
              ["Goal", s.goal],
              ["Programme", s.programme],
              ["Duration", `${s.weeks} weeks`],
              ["Age", s.age],
            ].map(([k, v]) => (
              <div key={k} className="border-b border-graphite py-4 pr-4">
                <dt className="text-steel">{k}</dt>
                <dd className="mt-1.5">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ═════ BEFORE / AFTER SLIDER AND RESULTS ═════ */}
      <section className="bg-carbon pb-[clamp(88px,10vw,160px)]" aria-label="Before and after">
        <div className="container-site grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <BeforeAfter before={s.before} after={s.after} afterLabel={`Week ${s.weeks}`} alt={`${s.name} (stock image)`} />
            <p className="mt-3 text-[13px] text-steel">Stock images of a model, used as demonstration content. Not a client result.</p>
          </div>
          <div className="lg:col-span-5">
            <h2 className="label-mono text-steel">Results</h2>
            <table className="mt-4 w-full border-t border-graphite font-mono text-[13px] uppercase">
              <thead className="sr-only">
                <tr><th>Measure</th><th>Before</th><th>After</th></tr>
              </thead>
              <tbody>
                {s.results.map((r) => (
                  <tr key={r.label} className="border-b border-graphite">
                    <th scope="row" className="py-4 text-left font-normal tracking-[0.1em] text-steel">{r.label}</th>
                    <td className="py-4 text-right">{r.from}</td>
                    <td className="py-4 pl-4 text-right text-gold">→ {r.to}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <blockquote className="display mt-10 text-[clamp(26px,2.8vw,40px)] font-medium normal-case! italic leading-[1.08]">“{s.quote}”</blockquote>
            <p className="mt-4 font-mono text-[12px] uppercase tracking-[0.14em] text-steel">{s.name} · Sample testimonial</p>
          </div>
        </div>
      </section>

      {/* ═════ WEEK-BY-WEEK JOURNEY ═════ */}
      <section className="on-light bg-fog text-carbon" aria-labelledby="journey">
        <div className="container-site section-y">
          <SectionLabel tone="dark">The journey</SectionLabel>
          <h2 id="journey" className="display mt-6 text-[clamp(26px,5.4vw,84px)]">Week by week.</h2>
          <ol className="relative mt-14 border-l border-carbon/30 pl-8 sm:pl-12">
            {s.journey.map((j, i) => (
              <Reveal as="li" key={i} className="relative pb-12 last:pb-0">
                <span aria-hidden className="absolute -left-[37px] top-1 h-2.5 w-2.5 bg-carbon sm:-left-[53px]" />
                <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-slate">{j.week}</p>
                <h3 className="mt-2 font-display text-[26px] sm:text-[34px] font-semibold uppercase leading-none">{j.title}</h3>
                <p className="mt-3 max-w-2xl text-[16px] sm:text-[17px] leading-relaxed text-iron">{j.text}</p>
              </Reveal>
            ))}
          </ol>
          <Link href={`/transformations/${next.slug}`} className="group mt-20 flex items-baseline justify-between gap-6 border-t-2 border-carbon pt-6">
            <span className="label-mono text-slate">Next story</span>
            <span className="min-w-0 text-right font-display text-[clamp(20px,3.4vw,52px)] font-semibold uppercase leading-none">
              {next.name} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-2">→</span>
            </span>
          </Link>
        </div>
      </section>

      <CtaBand title="Your story starts here." />
    </>
  );
}

// Detail pages are prerendered from generateStaticParams; unknown slugs
// must resolve to a real 404 before streaming, so the route blocks.
export const instant = false;
