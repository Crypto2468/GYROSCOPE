/**
 * ABOUT PAGE (/about)
 * Sections: Hero → Our story → Mission & vision → The method → Values →
 * Coaches → Call to action.
 * EDIT HERE: all copy is written directly in this file; photos come from
 * src/content/images.ts.
 */
import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { CtaBand } from "@/components/site/CtaBand";
import { Photo } from "@/components/ui/Photo";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal, ScaleIn } from "@/components/ui/Reveal";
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
      />

      {/* Story */}
      {/* ═════ OUR STORY ═════ */}
      <section className="on-light bg-fog text-carbon" aria-labelledby="story">
        <div className="container-site section-y grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel index="01" tone="dark">Our story</SectionLabel>
            <h2 id="story" className="display mt-6 text-[clamp(26px,5.4vw,84px)] lg:text-[clamp(40px,3.8vw,64px)]">
              Elite isn’t a level. It’s a habit.
            </h2>
          </div>
          <div className="space-y-6 text-[16px] sm:text-[18px] leading-relaxed text-iron lg:col-span-6 lg:col-start-7 lg:pt-14">
            {/* PLACEHOLDER STORY — replace with Chris’s own story, background and qualifications. */}
            <p>
              Chris Labrooy built Performance Elite on a simple observation: most people don’t fail because they lack motivation.
              They fail because motivation is all they have. When work gets busy or life gets loud, the plan disappears.
            </p>
            <p>
              Elite athletes don’t rely on motivation. They rely on a coach, a plan and standards they meet every week. Performance
              Elite brings that same approach to anyone ready to commit, whatever their starting point.
            </p>
            <p>
              Today our coaches work one-to-one with clients in the studio and online, combining strength training, practical
              nutrition and weekly accountability into one measured system.
            </p>
          </div>
        </div>
        <div className="container-site pb-[clamp(88px,10vw,160px)]">
          <div className="relative aspect-[21/9] overflow-hidden bg-graphite">
            <ScaleIn className="absolute inset-0">
              <Photo src={images.aboutStory} alt="Three people training with barbells in the studio" fill sizes="100vw" />
            </ScaleIn>
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      {/* ═════ MISSION AND VISION ═════ */}
      <section className="bg-carbon" aria-label="Mission and vision">
        <div className="container-site section-y grid grid-cols-1 gap-px bg-graphite md:grid-cols-2">
          {[
            { label: "Mission", title: "Make progress predictable.", text: "To give every client a clear plan, expert coaching and honest measurement, so that effort turns reliably into results." },
            { label: "Vision", title: "Strong for life.", text: "A community of people who are stronger, healthier and more confident at fifty than they were at thirty, and who know exactly how they got there." },
          ].map((b) => (
            <Reveal key={b.label} className="bg-carbon p-8 sm:p-12 lg:p-16">
              <p className="label-mono text-gold">{b.label}</p>
              <h3 className="display mt-6 text-[clamp(26px,4.4vw,68px)]">{b.title}</h3>
              <p className="mt-6 max-w-md text-[16px] sm:text-[18px] leading-relaxed text-ash">{b.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Philosophy quote */}
      {/* ═════ PHILOSOPHY QUOTE ═════ */}
      <section className="border-y border-graphite bg-charcoal" aria-labelledby="philosophy">
        <div className="container-site section-y">
          <SectionLabel index="02">
            <span id="philosophy">Fitness philosophy</span>
          </SectionLabel>
          <Reveal>
            <p className="display mt-10 max-w-[1200px] text-[clamp(26px,4.8vw,72px)] font-medium normal-case! italic leading-[1.04]">
              Train for strength. Eat for the life you actually live. Measure everything that matters. Repeat for years.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Methodology */}
      {/* ═════ THE METHOD — assess, build, load, sustain ═════ */}
      <section className="bg-carbon" aria-labelledby="method">
        <div className="container-site section-y">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionLabel index="03">Training methodology</SectionLabel>
              <h2 id="method" className="display mt-6 text-[clamp(29px,6vw,96px)]">
                Four phases.
                <br />
                No guesswork.
              </h2>
            </div>
            <p className="text-[16px] sm:text-[18px] leading-relaxed text-ash lg:col-span-5 lg:col-start-8 lg:pt-12">
              Every Performance Elite programme, from a 12-week strength block to ongoing personal training, moves through the same four
              phases. You always know what you’re doing, why, and what comes next.
            </p>
          </div>
          <ol className="mt-20 grid grid-cols-1 gap-px bg-graphite sm:grid-cols-2 lg:grid-cols-4">
            {method.map((m, i) => (
              <Reveal as="li" key={m.n} delay={i * 0.08} className="relative bg-carbon p-8 pt-10">
                <span className="absolute left-0 top-0 h-0.5 w-12 bg-gold" aria-hidden />
                <p className="font-mono text-[13px] text-gold">{m.n}</p>
                <h3 className="display mt-4 text-[30px] sm:text-[clamp(28px,2.8vw,44px)]">{m.name}</h3>
                <p className="mt-4 text-[16px] leading-relaxed text-ash">{m.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Values */}
      {/* ═════ VALUES ═════ */}
      <section className="on-light bg-bone text-carbon" aria-labelledby="values">
        <div className="container-site section-y">
          <SectionLabel index="04" tone="dark">Brand values</SectionLabel>
          <h2 id="values" className="display mt-6 text-[clamp(29px,6vw,96px)]">
            What we stand on.
          </h2>
          <div className="mt-16 grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={(i % 3) * 0.08} className="border-t-2 border-carbon pt-6">
                <p className="font-mono text-[12px] text-slate">0{i + 1}</p>
                <h3 className="mt-3 font-display text-[26px] sm:text-[34px] font-semibold uppercase leading-none">{v.title}</h3>
                <p className="mt-4 text-[16px] sm:text-[17px] leading-relaxed text-iron">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Coaches */}
      {/* ═════ COACHES ═════ */}
      <section className="bg-charcoal" aria-labelledby="coaches">
        <div className="container-site section-y grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
          <div className="relative aspect-[4/5] overflow-hidden bg-graphite">
            <Photo src={images.coachPortrait} alt="Performance Elite coach in the studio" fill sizes="(min-width:1024px) 45vw, 100vw" />
          </div>
          <div>
            <SectionLabel index="05">Our coaches</SectionLabel>
            <h2 id="coaches" className="display mt-6 text-[clamp(26px,5vw,80px)]">
              Coaching is a craft.
            </h2>
            <p className="mt-6 max-w-lg text-[16px] sm:text-[18px] leading-relaxed text-ash">
              Every Performance Elite coach holds recognised qualifications in personal training and nutrition, completes ongoing education
              every year, and is reviewed on one thing above all: the progress of the people they coach.
            </p>
            <ul className="mt-8 space-y-3 font-mono text-[13px] uppercase tracking-[0.12em]">
              {["Level 3+ personal training qualification", "Nutrition coaching certification", "Ongoing education every quarter", "First aid and CPR certified"].map((x) => (
                <li key={x} className="flex gap-3">
                  <span className="text-gold">—</span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CtaBand title="Start with a conversation." />
    </>
  );
}
