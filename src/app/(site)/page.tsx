/**
 * HOME PAGE (/)
 * Sections, top to bottom, each with its own composition:
 *   Hero (full-bleed photograph, oversized type)  →  Philosophy (type only)  →
 *   Programmes (full-width list over photo backdrops)  →  Coaching (wide
 *   photograph, headline across its edge, four reasons)  →  Transformations
 *   (staggered before/after, demo)  →  Client voices (quote on a photograph)  →
 *   Latest Journal articles (live from the CMS)  →  Call to action.
 * EDIT HERE: headlines and paragraphs are written directly in the JSX below.
 * Programme names come from src/content/programmes.ts, stories and quotes
 * from src/content/stories.ts, photos from src/content/images.ts.
 */
import Image from "next/image";
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { ProgrammeIndex } from "@/components/site/ProgrammeIndex";
import { TestimonialSlider } from "@/components/site/TestimonialSlider";
import { JournalCard } from "@/components/site/JournalCard";
import { CtaBand } from "@/components/site/CtaBand";
import { images } from "@/content/images";
import { programmes } from "@/content/programmes";
import { stories, testimonials } from "@/content/stories";
import { getLatestPosts } from "@/lib/posts";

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
      {/* ═════ HERO — one full-bleed photograph with a single left-aligned text block anchored to the container grid:
           headline → sentence → button. The face stays clear on the right/upper part of the frame. ═════ */}
      <section className="relative isolate flex min-h-[max(600px,min(100svh,900px))] flex-col justify-end overflow-hidden bg-carbon" aria-labelledby="home-title">
        <Photo
          src={images.hero}
          alt={images.heroAlt}
          fill
          priority
          sizes="100vw"
          keepColor
          className="settle object-[64%_0%] grayscale-[0.6] sepia-[0.22] contrast-[1.05] md:object-[center_18%]"
        />
        {/* Only the lower part (where the text sits) and a thin strip behind the menu are darkened. */}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/55 via-35% to-transparent to-65%" />
        <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-carbon/70 via-carbon/25 via-45% to-transparent to-60% md:block" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-carbon/60 to-transparent" />

        <div className="container-site relative pb-[clamp(40px,7svh,80px)] pt-40">
          <h1
            id="home-title"
            className="enter max-w-[9em] text-balance font-display text-[clamp(52px,7.4vw,112px)] font-medium leading-[0.98] tracking-[-0.015em] text-bone sm:max-w-none"
          >
            Become <em className="text-gold">elite.</em>
          </h1>
          <p className="enter mt-[clamp(16px,2.2vw,28px)] max-w-[28em] [--i:1] text-pretty text-[16px] font-light leading-relaxed text-bone/90 sm:text-[18px]">
            Structured training, one-to-one coaching and measured progress for people who are done starting over.
          </p>
          <ButtonLink href="/get-started" size="lg" arrow className="enter mt-[clamp(24px,3vw,36px)] w-full sm:w-auto [--i:2]">
            Get started
          </ButtonLink>
        </div>
      </section>

      {/* ═════ PHILOSOPHY — type only. A narrow left gutter is left empty on purpose. ═════ */}
      <section className="section-y" aria-labelledby="philosophy">
        <div className="container-site grid grid-cols-1 lg:grid-cols-12">
          <p className="label-mono hidden pt-4 text-steel lg:col-span-2 lg:block">Philosophy</p>
          <div className="lg:col-span-10">
            <Reveal>
              <h2 id="philosophy" className="t-h1 max-w-[10em]">
                Motivation fades. <em>Structure stays.</em>
              </h2>
              <p className="t-lead mt-8">We build the routine that keeps you moving on the good days and the hard ones.</p>
            </Reveal>
            <div className="mt-[clamp(56px,7vw,104px)] grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-3">
              {principles.map((p, n) => (
                <Reveal key={p.title} index={n} className="border-t rule pt-6">
                  <h3 className="t-h3">{p.title}</h3>
                  <p className="t-body mt-3 text-[15.5px]">{p.text}</p>
                </Reveal>
              ))}
            </div>
            <ButtonLink href="/about" variant="text" arrow className="mt-12">
              Our story
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ═════ PROGRAMMES — six names across the full width; photographs fade in behind (src/content/programmes.ts) ═════ */}
      <ProgrammeIndex
        programmes={programmes.map(({ slug, name, meta, summary }) => ({ slug, name, meta, summary }))}
        images={images.programmes}
        heading={
          <>
            <h2 id="programmes-title" className="t-h2 max-w-[14em]">
              Six ways to train. <em>One standard.</em>
            </h2>
            <ButtonLink href="/programmes" variant="text" arrow>
              All programmes
            </ButtonLink>
          </>
        }
      />

      {/* ═════ COACHING — a wide photograph; the headline runs across its lower edge; four reasons below, staggered ═════ */}
      <section className="section-y" aria-labelledby="why-title">
        <div className="container-site">
          <Reveal variant="image" className="relative aspect-[4/3] overflow-hidden bg-charcoal sm:aspect-[16/9] lg:aspect-[21/9]">
            <Photo src={images.coaching} alt={images.coachingAlt} fill sizes="(min-width:1280px) 1136px, 100vw" className="object-[center_30%]" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-carbon/90 via-carbon/10 to-transparent" />
          </Reveal>
          <Reveal as="h2" id="why-title" className="t-h1 relative -mt-[0.62em] pl-[clamp(0px,3vw,40px)]">
            Strength is a system.
            <br className="hidden md:block" /> <em>We built one.</em>
          </Reveal>
          <div className="mt-[clamp(48px,6vw,88px)] grid grid-cols-1 gap-x-12 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
            {reasons.map((r, i) => (
              <Reveal key={r.title} index={i} className={i % 2 === 1 ? "xl:mt-14" : undefined}>
                <h3 className="t-h3">{r.title}</h3>
                <p className="t-body mt-3 text-[15.5px]">{r.text}</p>
              </Reveal>
            ))}
          </div>
          <ButtonLink href="/personal-training" variant="text" arrow className="mt-12">
            How coaching works
          </ButtonLink>
        </div>
      </section>

      {/* ═════ TRANSFORMATIONS — before (smaller) and after (larger) side by side, text in the empty corner ═════ */}
      <section className="section-y border-t rule bg-charcoal" aria-labelledby="stories-title">
        <div className="container-site">
          <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-0">
            <Reveal className="col-span-2 mb-6 lg:col-span-5 lg:mb-10">
              <DemoBadge />
              <h2 id="stories-title" className="t-h1 mt-5">
                Measured <em>change.</em>
              </h2>
              <p className="label-mono mt-8 text-steel">
                Sample client · Age {story.age} · {story.weeks} weeks
              </p>
              <h3 className="t-h3 mt-2 text-[clamp(26px,2.6vw,34px)]">{story.name}</h3>
              <p className="t-body mt-3 max-w-[26em] text-[15.5px]">
                Goal: {story.goal.toLowerCase()}. {story.summary}
              </p>
            </Reveal>
            <Reveal as="figure" variant="image" className="relative aspect-[4/5] self-end overflow-hidden bg-carbon lg:col-span-5 lg:col-start-1 lg:row-start-2">
              <Image
                src={story.before}
                alt={`${story.name} sample transformation, before`}
                fill
                sizes="(min-width:1280px) 460px, 50vw"
                className="object-cover grayscale-[0.85] sepia-[0.15] contrast-[1.05]"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-carbon/85 to-transparent px-4 pb-4 pt-12 text-[12px] uppercase tracking-[0.18em] text-bone sm:px-6">
                Week 00
              </figcaption>
            </Reveal>
            <Reveal as="figure" variant="image" index={1} className="relative aspect-[4/5] overflow-hidden bg-carbon lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
              <Image
                src={story.after}
                alt={`${story.name} sample transformation, after`}
                fill
                sizes="(min-width:1280px) 650px, 50vw"
                className="object-cover grayscale-[0.85] sepia-[0.15] contrast-[1.05]"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-carbon/85 to-transparent px-4 pb-4 pt-12 text-[12px] uppercase tracking-[0.18em] text-gold sm:px-6">
                Week {story.weeks}
              </figcaption>
            </Reveal>
          </div>
          <dl className="mt-10 grid grid-cols-1 gap-x-8 sm:grid-cols-3">
            {story.results.map((m, n) => (
              <Reveal key={m.label} index={n} className="border-t rule py-5">
                <dt className="text-[12px] uppercase tracking-[0.16em] text-steel">{m.label}</dt>
                <dd className="mt-2 font-display text-[clamp(26px,2.4vw,32px)] leading-tight text-bone">
                  {m.from} <span className="text-steel">→</span> <span className="text-gold">{m.to}</span>
                </dd>
              </Reveal>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            <ButtonLink href={`/transformations/${story.slug}`} variant="text" arrow>
              Read the full story
            </ButtonLink>
            <ButtonLink href="/transformations" variant="text" arrow>
              All transformations
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ═════ CLIENT VOICES — one large quote over a dark photograph (src/content/stories.ts) ═════ */}
      <section className="relative isolate overflow-hidden bg-carbon" aria-label="Client voices">
        <Photo src={images.gymInterior} alt="" fill sizes="100vw" className="opacity-30" />
        <div aria-hidden className="absolute inset-0 bg-carbon/60" />
        <div className="container-site section-y relative">
          <Reveal variant="fade">
            <TestimonialSlider items={testimonials} />
          </Reveal>
        </div>
      </section>

      {/* ═════ LATEST JOURNAL ARTICLES — newest 4 published posts from the CMS ═════ */}
      <section className="section-y" aria-labelledby="journal-title">
        <div className="container-site">
          <Reveal className="mb-[clamp(36px,5vw,64px)] flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <h2 id="journal-title" className="t-h2">
              From the <em>Journal.</em>
            </h2>
            <ButtonLink href="/journal" variant="text" arrow>
              View the Journal
            </ButtonLink>
          </Reveal>
          <LatestArticles />
        </div>
      </section>

      <CtaBand />
    </>
  );
}

async function LatestArticles() {
  // If the database is unreachable the page still renders (with the empty state).
  const posts = await getLatestPosts(4).catch(() => []);
  if (posts.length === 0) {
    return <p className="t-body">New articles are on the way. Check back soon.</p>;
  }
  const [lead, ...rest] = posts;
  return (
    <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-12" data-testid="latest-articles">
      <Reveal className="lg:col-span-7">
        <JournalCard post={lead} size="lg" />
      </Reveal>
      <div className="lg:col-span-5">
        {rest.map((p, n) => (
          <Reveal key={p.id} index={n + 1}>
            <JournalCard post={p} size="row" />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
