/**
 * SINGLE STORY PAGE (/transformations/<slug>)
 * Generated from each entry in src/content/stories.ts: before/after slider,
 * results, week-by-week journey and quote.
 * EDIT HERE: change the content in src/content/stories.ts.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/site/CtaBand";
import { BeforeAfter } from "@/components/site/BeforeAfter";
import { DemoBadge } from "@/components/ui/DemoBadge";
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
      {/* ═════ STORY HEADER ═════ */}
      <section className="pb-12 pt-36 sm:pt-44">
        <div className="container-site">
          <nav aria-label="Breadcrumb" className="enter text-[13px] text-steel">
            <Link href="/transformations" className="transition-colors hover:text-gold">Transformations</Link>
            <span aria-hidden className="mx-2">/</span>
            <span className="text-ash">{s.name}</span>
          </nav>
          <div className="enter mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 [--i:1]">
            <h1 className="t-h1">{s.name}</h1>
            <DemoBadge />
          </div>
          <dl className="enter mt-10 grid grid-cols-2 gap-x-8 md:grid-cols-4 [--i:2]">
            {[
              ["Goal", s.goal],
              ["Programme", s.programme],
              ["Duration", `${s.weeks} weeks`],
              ["Age", s.age],
            ].map(([k, v]) => (
              <div key={k} className="border-t rule py-4">
                <dt className="text-[12px] uppercase tracking-[0.16em] text-steel">{k}</dt>
                <dd className="mt-1.5 text-[16px] text-bone">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ═════ BEFORE / AFTER SLIDER AND RESULTS ═════ */}
      <section className="pb-[clamp(72px,9vw,128px)]" aria-label="Before and after">
        <div className="container-site grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-12">
          <Reveal variant="image" className="lg:col-span-7">
            <BeforeAfter before={s.before} after={s.after} afterLabel={`Week ${s.weeks}`} alt={`${s.name} (stock image)`} />
            <p className="mt-3 text-[13px] text-steel">Stock images of a model, used as demonstration content. Not a client result.</p>
          </Reveal>
          <Reveal index={1} className="lg:col-span-5">
            <h2 className="text-[12px] uppercase tracking-[0.16em] text-steel">Results</h2>
            <table className="mt-4 w-full border-t rule text-[15px]">
              <thead className="sr-only">
                <tr><th>Measure</th><th>Before</th><th>After</th></tr>
              </thead>
              <tbody>
                {s.results.map((r) => (
                  <tr key={r.label} className="border-b rule">
                    <th scope="row" className="py-4 text-left font-normal text-steel">{r.label}</th>
                    <td className="py-4 text-right text-ash">{r.from}</td>
                    <td className="py-4 pl-4 text-right text-gold">→ {r.to}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <blockquote className="t-quote mt-10 text-[clamp(24px,2.6vw,36px)]">“{s.quote}”</blockquote>
            <p className="mt-4 text-[14px] text-steel">{s.name} · Sample testimonial</p>
          </Reveal>
        </div>
      </section>

      {/* ═════ WEEK-BY-WEEK JOURNEY ═════ */}
      <section className="border-t rule bg-charcoal" aria-labelledby="journey">
        <div className="container-site section-y">
          <h2 id="journey" className="t-h2">
            Week <em>by week.</em>
          </h2>
          <ol className="mt-[clamp(32px,4vw,56px)] border-b rule">
            {s.journey.map((j, i) => (
              <Reveal as="li" key={i} index={i % 4} className="grid grid-cols-1 gap-x-12 gap-y-2 border-t rule py-8 md:grid-cols-12">
                <p className="text-[13px] uppercase tracking-[0.16em] text-gold md:col-span-3">{j.week}</p>
                <div className="md:col-span-8 md:col-start-5">
                  <h3 className="t-h3">{j.title}</h3>
                  <p className="t-body mt-3 max-w-[36em]">{j.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          <Link href={`/transformations/${next.slug}`} className="group mt-14 flex items-baseline justify-between gap-6">
            <span className="text-[12px] uppercase tracking-[0.16em] text-steel">Next story</span>
            <span className="t-h2 min-w-0 text-right text-[clamp(24px,3.4vw,46px)] transition-colors group-hover:text-gold">
              {next.name} <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1.5">→</span>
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
