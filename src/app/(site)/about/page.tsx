/**
 * ABOUT PAGE (/about)
 * Sections: Hero → Our story (editorial) → Mission & vision → Philosophy
 * quote → The method (four phases) → Values → Coaches → Call to action.
 * EDIT HERE: all copy is written directly in this file; photos come from
 * src/content/images.ts.
 */
import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { CtaBand } from "@/components/site/CtaBand";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { images } from "@/content/images";

export const metadata: Metadata = {
  title: "About",
  description: "The Performance Elite story, mission and method: structured, measured coaching with Chris Labrooy.",
};

const method = [
  { n: "01", name: "Assess", text: "A full movement screen, strength baseline, body composition and a conversation about your life, schedule and history. Nothing is planned until we know where you start." },
  { n: "02", name: "Build", text: "Your coach writes a phased plan: training blocks, nutrition targets and habits, each with a clear purpose and a date to review it." },
  { n: "03", name: "Load", text: "Weekly progression in training and nutrition, adjusted from your check-in data. Hard enough to change you, sustainable enough to keep going." },
  { n: "04", name: "Sustain", text: "Every programme ends with a transition to maintenance, so you keep the result and know how to manage it on your own." },
];

const values = [
  { title: "Discipline", text: "We turn up prepared, every session. We expect the same commitment from ourselves that we ask of you." },
  { title: "Precision", text: "Details matter: a rep range, a portion, a week of sleep. We measure what moves results and ignore what doesn’t." },
  { title: "Honesty", text: "Clear expectations, realistic timelines and no miracle claims. Results vary, and we’ll always tell you where you stand." },
  { title: "Consistency", text: "The best plan is the one you can repeat. We design for months and years, not for a dramatic first week." },
  { title: "Respect", text: "Every client starts somewhere different. We coach the person in front of us, without ego or judgement." },
  { title: "Craft", text: "Our coaches study, practise and review constantly. Coaching is a skill, and we treat it like one." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        label="About Chris Labrooy"
        lines={["Elite is", "a standard."]}
        intro="Performance Elite is Chris Labrooy’s coaching practice: structured training, measured progress and personal accountability for people who are ready to commit."
        image={images.aboutHero}
        position="center 30%"
      />

      {/* ═════ OUR STORY — a heading, a narrow column of text, then one wide photograph ═════ */}
      <section className="section-y" aria-labelledby="story">
        <div className="container-site">
          <h2 id="story" className="t-h1 max-w-[11em]">
            Elite isn’t a level. <em>It’s a habit.</em>
          </h2>
          {/* PLACEHOLDER STORY — replace with Chris’s own story, background and qualifications. */}
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12">
            <Reveal className="space-y-6 text-[17px] leading-[1.75] text-ash sm:text-[18px] lg:col-span-6 lg:col-start-5">
              <p className="text-[19px] text-bone sm:text-[21px]">
                Chris Labrooy built Performance Elite on a simple observation: most people don’t fail because they lack motivation.
                They fail because motivation is all they have.
              </p>
              <p>
                When work gets busy or life gets loud, the plan disappears. Elite athletes don’t rely on motivation. They rely on a
                coach, a plan and standards they meet every week. Performance Elite brings that same approach to anyone ready to commit,
                whatever their starting point.
              </p>
              <p>
                Today our coaches work one-to-one with clients in the studio and online, combining strength training, practical
                nutrition and weekly accountability into one measured system.
              </p>
            </Reveal>
          </div>
          <Reveal variant="image" className="relative mt-[clamp(48px,6vw,88px)] aspect-[4/3] overflow-hidden bg-charcoal sm:aspect-[16/9] lg:aspect-[21/9]">
            <Photo src={images.aboutStory} alt="Three people training with barbells in the studio" fill sizes="(min-width:1280px) 1136px, 100vw" />
          </Reveal>
        </div>
      </section>

      {/* ═════ MISSION AND VISION ═════ */}
      <section className="border-t rule" aria-label="Mission and vision">
        <div className="container-site section-y grid grid-cols-1 gap-x-16 gap-y-16 md:grid-cols-2">
          {[
            { label: "Mission", title: "Make progress predictable.", text: "To give every client a clear plan, expert coaching and honest measurement, so that effort turns reliably into results." },
            { label: "Vision", title: "Strong for life.", text: "A community of people who are stronger, healthier and more confident at fifty than they were at thirty, and who know exactly how they got there." },
          ].map((b, n) => (
            <Reveal key={b.label} index={n}>
              <p className="label-mono text-gold">{b.label}</p>
              <h3 className="t-h2 mt-5">{b.title}</h3>
              <p className="t-body mt-5 max-w-[26em]">{b.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═════ PHILOSOPHY — one large quotation ═════ */}
      <section className="bg-charcoal" aria-label="Fitness philosophy">
        <div className="container-site section-y text-center">
          <Reveal>
            <p className="t-quote mx-auto max-w-[22em]">
              Train for strength. Eat for the life you actually live. Measure everything that matters. Repeat for years.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ═════ THE METHOD — assess, build, load, sustain ═════ */}
      <section className="section-y" aria-labelledby="method">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
            <h2 id="method" className="t-h1">
              Four phases. <em>No guesswork.</em>
            </h2>
            <p className="t-lead max-w-[26em]">
              Every programme, from a 12-week strength block to ongoing personal training, moves through the same four phases.
            </p>
          </div>
          <ol className="mt-[clamp(48px,6vw,88px)] grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {method.map((m, n) => (
              <Reveal as="li" key={m.n} index={n} className="border-t border-gold/60 pt-6">
                <p className="text-[13px] tabular-nums tracking-[0.18em] text-gold">{m.n}</p>
                <h3 className="t-h2 mt-4">{m.name}</h3>
                <p className="t-body mt-4">{m.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ═════ VALUES — a plain two-column list ═════ */}
      <section className="border-t rule bg-charcoal" aria-labelledby="values">
        <div className="container-site section-y">
          <h2 id="values" className="t-h2">
            What we <em>stand on.</em>
          </h2>
          <dl className="mt-[clamp(32px,4vw,56px)] border-b rule">
            {values.map((v) => (
              <Reveal key={v.title} className="grid grid-cols-1 gap-x-12 gap-y-3 border-t rule py-7 md:grid-cols-12">
                <dt className="t-h3 md:col-span-4">{v.title}</dt>
                <dd className="t-body max-w-[34em] md:col-span-7 md:col-start-6">{v.text}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* ═════ COACHES ═════ */}
      <section className="section-y" aria-labelledby="coaches">
        <div className="container-site grid grid-cols-1 items-center gap-x-20 gap-y-12 lg:grid-cols-12">
          <Reveal variant="image" className="relative aspect-[4/5] overflow-hidden bg-charcoal lg:col-span-5">
            <Photo src={images.coachPortrait} alt="Performance Elite coach in the studio" fill sizes="(min-width:1024px) 40vw, 100vw" />
          </Reveal>
          <Reveal index={1} className="lg:col-span-6 lg:col-start-7">
            <h2 id="coaches" className="t-h1">
              Coaching is <em>a craft.</em>
            </h2>
            <p className="t-lead mt-6">
              Every Performance Elite coach holds recognised qualifications in personal training and nutrition, completes ongoing
              education every year, and is reviewed on one thing above all: the progress of the people they coach.
            </p>
            <ul className="mt-9 border-t rule">
              {["Level 3+ personal training qualification", "Nutrition coaching certification", "Ongoing education every quarter", "First aid and CPR certified"].map((x) => (
                <li key={x} className="flex gap-4 border-b rule py-4 text-[16px] text-bone">
                  <span aria-hidden className="mt-[0.65em] h-1 w-1 shrink-0 rounded-full bg-gold" />
                  {x}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <CtaBand title="Start with a conversation." />
    </>
  );
}
