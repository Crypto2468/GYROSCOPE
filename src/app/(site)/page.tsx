/**
 * HOME PAGE (/)
 * Sections, top to bottom: Hero → method strip → Philosophy → Programmes list →
 * Why Performance Elite → Transformations (demo) → Testimonials → Latest Journal
 * articles (live from the CMS) → Call to action.
 * EDIT HERE: headlines and paragraphs are written directly in the JSX below.
 * Programme names come from src/content/programmes.ts, stories and quotes
 * from src/content/stories.ts, photos from src/content/images.ts.
 */
import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal, MaskLines, ScaleIn } from "@/components/ui/Reveal";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Crest } from "@/components/site/Crest";
import { ProgrammeIndex } from "@/components/site/ProgrammeIndex";
import { BeforeAfter } from "@/components/site/BeforeAfter";
import { TestimonialSlider } from "@/components/site/TestimonialSlider";
import { JournalCard } from "@/components/site/JournalCard";
import { CtaBand } from "@/components/site/CtaBand";
import { Marquee } from "@/components/site/Marquee";
import { images } from "@/content/images";
import { programmes } from "@/content/programmes";
import { stories, testimonials } from "@/content/stories";
import { getLatestPosts } from "@/lib/posts";

const phases = [
  { n: "01", name: "Assess", text: "Measure the start" },
  { n: "02", name: "Build", text: "Programme the plan" },
  { n: "03", name: "Load", text: "Progress every week" },
  { n: "04", name: "Sustain", text: "Keep the result" },
];

const principles = [
  { title: "Precision", text: "Every session, set and meal has a reason. Plans are written for your body, your schedule and your starting point." },
  { title: "Consistency", text: "Progress comes from showing up for months, not from one hard week. We make the routine simple enough to keep." },
  { title: "Accountability", text: "Your coach owns the outcome with you, checks in every week and adjusts the plan before you stall." },
];

const reasons = [
  { title: "Measured, not guessed", text: "A full assessment on day one, then strength, body composition and habits tracked every week, so every decision is made from data." },
  { title: "One coach, full ownership", text: "The same coach runs your sessions, your nutrition and your check-ins. Nothing falls between the gaps." },
  { title: "Programmed in phases", text: "Training moves through planned blocks of build, load and recovery, so progress keeps coming after the first month." },
  { title: "Built to last", text: "We teach you why each change works, so the result survives holidays, busy quarters and life after the programme." },
];

export default function HomePage() {
  const story = stories[0];
  return (
    <>
      {/* A · HERO */}
      {/* ═════ HERO — headline, intro and the two main buttons ═════ */}
      <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-carbon">
        <div className="kenburns absolute inset-0">
          <Photo src={images.hero} alt={images.heroAlt} fill priority sizes="100vw" className="object-[70%_center]" />
        </div>
        {/* Cinematic shading: on phones and tablets a top-to-bottom fade behind the centred
            text; on larger screens dark on the left for the text. Plus a
            vignette and a fade into the next section at the bottom. */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,9,8,0.55)_0%,rgba(10,9,8,0.82)_50%,rgba(10,9,8,0.95)_100%)] lg:bg-[linear-gradient(90deg,rgba(10,9,8,0.95)_0%,rgba(10,9,8,0.7)_45%,rgba(10,9,8,0.2)_100%)]" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_90%_at_70%_40%,transparent_40%,rgba(10,9,8,0.75)_100%)]" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-carbon to-transparent" />
        {/* Slowly turning CL crest: a centred emblem above the text on phones and
            tablets, on the right on larger screens. Always fully on screen. */}
        <Crest className="pointer-events-none absolute left-1/2 top-[92px] w-[min(44vw,320px)] -translate-x-1/2 lg:left-auto lg:right-[4vw] lg:top-1/2 lg:w-[30vw] xl:right-[4vw] xl:w-[34vw] lg:max-w-[560px] lg:translate-x-0 lg:-translate-y-1/2 lg:opacity-80" />
        <div className="container-site relative pt-[calc(104px+min(44vw,320px))] text-center lg:pt-40 lg:text-left">
          <SectionLabel tone="accent" className="justify-center lg:justify-start">
            <span className="lg:hidden">Performance coaching</span>
            <span className="hidden lg:inline">Performance &amp; transformation coaching</span>
          </SectionLabel>
          <h1 className="display mt-5 text-[clamp(48px,13vw,184px)] leading-[0.92] lg:mt-7 lg:text-[min(12vw,184px)]">
            <MaskLines
              lines={[
                "Become",
                <>
                  <em className="accent gold-metal pr-[0.06em]">elite.</em>
                </>,
              ]}
            />
          </h1>
          <span aria-hidden className="hairline-gold mx-auto mt-6 block w-[min(60%,420px)] lg:mx-0 lg:mt-9" />
          <p className="mx-auto mt-5 max-w-[340px] text-[15px] font-light leading-relaxed text-ash sm:max-w-[520px] sm:text-[18px] lg:mx-0 lg:mt-8 lg:text-[19px]">
            Structured training, one-to-one coaching and measured progress for people who are done starting over.
          </p>
          <div className="mx-auto mt-7 flex max-w-[330px] flex-col gap-2.5 sm:max-w-none sm:flex-row sm:justify-center lg:mx-0 lg:mt-10 lg:justify-start lg:gap-3.5">
            <ButtonLink href="/get-started" size="lg" arrow className="w-full py-4! sm:w-auto sm:py-5!">
              Get started
            </ButtonLink>
            <ButtonLink href="/programmes" variant="ghost" size="lg" className="w-full py-4! sm:w-auto sm:py-5!">
              Explore programmes
            </ButtonLink>
          </div>
        </div>
        {/* Scroll cue (desktop) */}
        <div aria-hidden className="absolute bottom-28 right-[clamp(20px,4vw,56px)] hidden flex-col items-center gap-4 lg:flex">
          <span className="label-mono text-[10px] text-steel [writing-mode:vertical-rl]">Scroll</span>
          <span className="relative block h-16 w-px overflow-hidden bg-white/15">
            <span className="scroll-cue absolute inset-0 bg-gold" />
          </span>
        </div>
        <div className="container-site relative mt-20 sm:mt-24">
          <ol className="grid grid-cols-2 border-t border-white/20 md:grid-cols-4">
            {phases.map((p) => (
              <li key={p.n} className="flex flex-wrap justify-center gap-x-3 gap-y-1 py-5 font-mono text-[12px] uppercase tracking-[0.14em] lg:justify-start">
                <span className="text-gold">{p.n}</span>
                <span>{p.name}</span>
                <span className="hidden text-steel xl:inline">— {p.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* RIBBON of brand words (src/components/site/Marquee.tsx) */}
      <Marquee />

      {/* B · PHILOSOPHY */}
      {/* ═════ PHILOSOPHY — intro statement and three principles ═════ */}
      <section className="on-light bg-fog text-carbon" aria-labelledby="philosophy">
        <div className="container-site section-y">
          <SectionLabel index="01" tone="dark">Philosophy</SectionLabel>
          <Reveal>
            <h2 id="philosophy" className="display mt-10 max-w-[1180px] text-[clamp(30px,5.4vw,84px)] font-semibold leading-[1.02]">
              Motivation fades. <em className="accent">Structure stays.</em>
            </h2>
            <p className="mt-7 max-w-[560px] text-[17px] leading-relaxed text-iron sm:text-[19px]">
              We build the routine that keeps you moving on the good days and the hard ones.
            </p>
          </Reveal>
          <div className="mt-20 grid grid-cols-1 gap-10 md:grid-cols-3 lg:mt-24">
            {principles.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.1} className="border-t-2 border-carbon pt-6">
                <h3 className="label-mono text-carbon">{p.title}</h3>
                <p className="mt-3.5 text-[16px] sm:text-[17px] leading-relaxed text-iron">{p.text}</p>
              </Reveal>
            ))}
          </div>
          <Link href="/about" className="label-mono mt-14 inline-flex items-center gap-3 text-carbon hover:text-slate">
            Our story <span aria-hidden>→</span>
          </Link>
        </div>
      </section>

      {/* C · PROGRAMMES */}
      {/* ═════ PROGRAMMES — list of the six programmes (from src/content/programmes.ts) ═════ */}
      <section className="bg-carbon" aria-labelledby="programmes-title">
        <div className="container-site section-y">
          <div className="mb-16 flex flex-wrap items-end justify-between gap-8">
            <div>
              <SectionLabel index="02">Programmes</SectionLabel>
              <h2 id="programmes-title" className="display mt-6 text-[clamp(29px,7vw,112px)]">
                Six ways to train.
                <br />
                <em className="accent gold-metal">One standard.</em>
              </h2>
            </div>
            <ButtonLink href="/programmes" variant="ghost" arrow>
              All programmes
            </ButtonLink>
          </div>
          <ProgrammeIndex
            programmes={programmes.map(({ slug, name, meta, summary }) => ({ slug, name, meta, summary }))}
            images={images.programmes}
          />
        </div>
      </section>

      {/* D · WHY Performance Elite */}
      {/* ═════ WHY Performance Elite — four reasons ═════ */}
      <section className="on-light bg-bone text-carbon" aria-labelledby="why-title">
        <div className="container-site section-y grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <div className="lg:sticky lg:top-28">
              <SectionLabel index="03" tone="dark">Why Performance Elite</SectionLabel>
              <h2 id="why-title" className="display mt-6 text-[clamp(29px,6vw,96px)]">
                Strength is a system.
                <br />
                <em className="accent">We built one.</em>
              </h2>
              <div className="relative mt-10 aspect-square overflow-hidden bg-fog">
                <ScaleIn className="absolute inset-0">
                  <Photo src={images.coaching} alt={images.coachingAlt} fill sizes="(min-width:1024px) 45vw, 100vw" />
                </ScaleIn>
              </div>
            </div>
          </div>
          <ol className="flex flex-col justify-end">
            {reasons.map((r, i) => (
              <Reveal as="li" key={r.title} className="grid grid-cols-[56px_minmax(0,1fr)] gap-4 border-t border-carbon pb-12 pt-9 sm:grid-cols-[64px_minmax(0,1fr)]">
                <span className="font-mono text-[13px] text-slate">0{i + 1}</span>
                <div>
                  <h3 className="font-display text-[26px] sm:text-[36px] font-semibold uppercase leading-none">{r.title}</h3>
                  <p className="mt-3.5 text-[16px] sm:text-[17px] leading-relaxed text-iron">{r.text}</p>
                </div>
              </Reveal>
            ))}
            <li className="border-t border-carbon pt-9">
              <ButtonLink href="/personal-training" variant="outline-dark" arrow>
                How coaching works
              </ButtonLink>
            </li>
          </ol>
        </div>
      </section>

      {/* E · TRANSFORMATIONS */}
      {/* ═════ TRANSFORMATIONS — featured demo story with before/after slider ═════ */}
      <section className="bg-charcoal" aria-labelledby="stories-title">
        <div className="container-site section-y">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-8">
            <div>
              <SectionLabel index="04">Transformations</SectionLabel>
              <h2 id="stories-title" className="display mt-6 text-[clamp(29px,7vw,112px)]">
                Measured <em className="accent gold-metal">change.</em>
              </h2>
            </div>
            <DemoBadge />
          </div>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <BeforeAfter before={story.before} after={story.after} afterLabel={`Week ${story.weeks}`} alt={`${story.name} sample transformation`} />
            </div>
            <div className="flex flex-col gap-7 lg:col-span-5">
              <div>
                <p className="label-mono text-steel">
                  Sample client · Age {story.age} · {story.weeks} weeks
                </p>
                <h3 className="display mt-3 text-[34px] sm:text-[56px] leading-[0.95]">{story.name}</h3>
                <p className="mt-4 text-[16px] sm:text-[17px] leading-relaxed text-ash">
                  Goal: {story.goal.toLowerCase()}. {story.summary}
                </p>
              </div>
              <dl className="border-t border-graphite font-mono text-[13px]">
                {story.results.map((m) => (
                  <div key={m.label} className="flex justify-between gap-4 border-b border-graphite py-4">
                    <dt className="uppercase tracking-[0.1em] text-steel">{m.label}</dt>
                    <dd className="uppercase">
                      {m.from} → <span className="text-gold">{m.to}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <blockquote className="text-[17px] sm:text-[19px] leading-normal">“{story.quote}”</blockquote>
              <div className="flex flex-wrap gap-6">
                <ButtonLink href={`/transformations/${story.slug}`} variant="text" size="sm" arrow>
                  Read the full story
                </ButtonLink>
                <ButtonLink href="/transformations" variant="text" size="sm" arrow className="text-white! hover:text-gold!">
                  All transformations
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* F · TESTIMONIALS */}
      {/* ═════ TESTIMONIALS — quote slider (src/content/stories.ts) ═════ */}
      <section className="border-t border-graphite bg-carbon" aria-labelledby="voices-title">
        <div className="container-site section-y">
          <SectionLabel index="05" className="mb-10">
            <span id="voices-title">Client voices</span>
          </SectionLabel>
          <TestimonialSlider items={testimonials} />
        </div>
      </section>

      {/* G · LATEST ARTICLES (live from the CMS) */}
      {/* ═════ LATEST JOURNAL ARTICLES — newest 4 published posts from the CMS ═════ */}
      <section className="on-light bg-bone text-carbon" aria-labelledby="journal-title">
        <div className="container-site section-y">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-8">
            <div>
              <SectionLabel index="06" tone="dark">The Journal</SectionLabel>
              <h2 id="journal-title" className="display mt-6 text-[clamp(29px,7vw,112px)]">
                Latest <em className="accent">articles.</em>
              </h2>
            </div>
            <ButtonLink href="/journal" variant="outline-dark" arrow>
              View the Journal
            </ButtonLink>
          </div>
          <LatestArticles />
        </div>
      </section>

      {/* H · CTA */}
      <CtaBand />
    </>
  );
}

async function LatestArticles() {
  const posts = await getLatestPosts(4);
  if (posts.length === 0) {
    return <p className="text-[16px] sm:text-[17px] text-iron">New articles are on the way. Check back soon.</p>;
  }
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4" data-testid="latest-articles">
      {posts.map((p) => (
        <JournalCard key={p.id} post={p} />
      ))}
    </div>
  );
}
