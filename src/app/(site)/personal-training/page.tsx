/**
 * PERSONAL TRAINING PAGE (/personal-training)
 * Sections: Hero → Five steps to start → What's included → Sample progress
 * report → FAQ → Call to action.
 * EDIT HERE: the `steps`, `features` and `faq` lists near the top of this file
 * hold most of the text; headings are in the JSX below.
 */
import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { CtaBand } from "@/components/site/CtaBand";
import { Faq } from "@/components/site/Faq";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { images } from "@/content/images";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Personal Training",
  description:
    "One-to-one personal training with a dedicated coach: personalised plans, strength and conditioning, nutrition guidance and weekly progress tracking.",
};

const steps = [
  { n: "01", title: "Consultation", text: "A free 30-minute conversation about your goal, history and schedule." },
  { n: "02", title: "Assessment", text: "Movement screen, strength baseline, body composition and lifestyle review." },
  { n: "03", title: "Your plan", text: "A written, phased plan for training, nutrition and habits, with review dates." },
  { n: "04", title: "Coaching", text: "Every session coached one-to-one. Daily support in the app between sessions." },
  { n: "05", title: "Review", text: "Weekly check-ins and a full progress review every four weeks." },
];

const features = [
  {
    key: "plans",
    title: "Personalised fitness plans",
    text: "No templates. Your coach writes your programme from your assessment, your goal and the time you actually have, then rewrites it as you progress.",
    points: ["Phased training blocks", "Built around your schedule", "Adjusted every week"],
  },
  {
    key: "coaching",
    title: "One-to-one coaching",
    text: "The same coach for every session. They learn how you move, how you respond and what keeps you going, and they own the result with you.",
    points: ["Dedicated coach", "Technique on every rep", "Support between sessions"],
  },
  {
    key: "strength",
    title: "Strength & conditioning",
    text: "Strength is the foundation of everything we do. Conditioning work is added to support your goal, never to simply make you tired.",
    points: ["Squat, hinge, press, pull", "Progressive overload", "Conditioning with purpose"],
  },
  {
    key: "tracking",
    title: "Progress tracking",
    text: "Body composition, strength, measurements, photos, sleep and steps. We track what matters so decisions are made from data, not feelings.",
    points: ["Weekly check-ins", "4-weekly progress reviews", "Clear, visual reports"],
  },
  {
    key: "nutrition",
    title: "Nutrition guidance",
    text: "Practical, flexible nutrition built around food you enjoy. Targets set from your real intake and adjusted from your results.",
    points: ["Personal targets", "Simple meal structures", "Eating out and travel strategies"],
  },
];

const metrics = [
  { label: "Back squat (top set)", value: "92.5 kg", delta: "+7.5 kg / 4 wks" },
  { label: "Body weight (7-day avg)", value: "81.4 kg", delta: "−1.6 kg / 4 wks" },
  { label: "Waist", value: "86 cm", delta: "−3 cm / 4 wks" },
  { label: "Sleep (avg)", value: "7 h 20", delta: "+35 min / 4 wks" },
];

const faq = [
  { q: "How much does personal training cost?", a: "Pricing depends on how many sessions you train each week and the length of your programme. We’ll give you full pricing at your free consultation, with no obligation." },
  { q: "I’m a complete beginner. Is that OK?", a: "Absolutely. Many of our clients have never lifted before. Every plan starts from your assessment and builds technique first." },
  { q: "What if I have an injury?", a: "Tell us at your consultation. We’ll adapt your training and, where needed, work alongside your physiotherapist or doctor." },
  { q: "Can I train online?", a: "Yes. Our Fitness Coaching and Nutrition Guidance programmes can be delivered fully or partly online." },
];

export default function PersonalTrainingPage() {
  return (
    <>
      <PageHero
        label="Personal training"
        lines={["One coach.", "One plan.", "Your result."]}
        intro="One-to-one coaching that combines strength training, nutrition and weekly accountability into a single, measured system."
        image={images.ptHero}
        position="center 25%"
      >
        <div className="mt-9">
          <ButtonLink href="/get-started?programme=personal-training" size="lg" arrow className="w-full sm:w-auto">
            Book a free consultation
          </ButtonLink>
        </div>
      </PageHero>

      {/* ═════ FIVE STEPS TO START (the `steps` list above) ═════ */}
      <section className="section-y" aria-labelledby="how">
        <div className="container-site">
          <h2 id="how" className="t-h1">
            Five steps <em>to start.</em>
          </h2>
          <ol className="mt-[clamp(40px,5vw,72px)] grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
            {steps.map((s, n) => (
              <Reveal as="li" key={s.n} index={n} className="border-t border-gold/60 pt-6">
                <p className="text-[13px] tabular-nums tracking-[0.18em] text-gold">{s.n}</p>
                <h3 className="t-h3 mt-3">{s.title}</h3>
                <p className="t-body mt-3 text-[15.5px]">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* One wide photograph to break up the text */}
      <Reveal variant="image" className="relative aspect-[4/3] overflow-hidden bg-charcoal sm:aspect-[16/9] lg:aspect-[21/8]">
        <Photo src={images.ptSpot} alt="" fill sizes="100vw" className="object-[center_35%]" />
      </Reveal>

      {/* ═════ WHAT'S INCLUDED — one row per item in the `features` list above ═════ */}
      <section className="section-y" aria-labelledby="included">
        <div className="container-site">
          <h2 id="included" className="t-h2">
            What’s <em>included.</em>
          </h2>
          <div className="mt-[clamp(32px,4vw,56px)] border-b rule">
            {features.map((f) => (
              <Reveal key={f.key} className="grid grid-cols-1 gap-x-12 gap-y-4 border-t rule py-9 md:grid-cols-12 md:py-11">
                <h3 className="t-h3 text-[clamp(24px,2.6vw,34px)] md:col-span-5">{f.title}</h3>
                <div className="md:col-span-6 md:col-start-7">
                  <p className="t-body">{f.text}</p>
                  <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-steel">
                    {f.points.map((p) => (
                      <li key={p} className="flex items-center gap-2.5">
                        <span aria-hidden className="h-1 w-1 rounded-full bg-gold" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═════ SAMPLE PROGRESS REPORT ═════ */}
      <section className="border-t rule bg-charcoal" aria-labelledby="tracking">
        <div className="container-site section-y">
          <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
            <h2 id="tracking" className="t-h2 max-w-[12em]">
              Every four weeks, <em>a clear report.</em>
            </h2>
            <p className="t-lead max-w-[28em]">
              Your coach reviews your numbers with you, explains what changed and why, and sets the next phase.
            </p>
          </div>
          <p className="mt-12 text-[12px] uppercase tracking-[0.16em] text-steel">Sample progress review · Weeks 5–8</p>
          <dl className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((m, n) => (
              <Reveal key={m.label} index={n} className="border-t rule py-6">
                <dt className="text-[13px] text-steel">{m.label}</dt>
                <dd className="mt-2 font-display text-[clamp(34px,3.4vw,46px)] leading-none text-bone">{m.value}</dd>
                <dd className="mt-2 text-[14px] text-gold">{m.delta}</dd>
              </Reveal>
            ))}
          </dl>
          <div className="mt-6" aria-hidden>
            <div className="flex h-24 items-end gap-1.5">
              {[38, 44, 41, 52, 55, 58, 63, 66, 64, 72, 78, 84].map((h, i) => (
                <div key={i} className={cn("flex-1", i >= 8 ? "bg-gold" : "bg-bone/15")} style={{ height: `${h}%` }} />
              ))}
            </div>
            <p className="mt-3 text-[12px] uppercase tracking-[0.16em] text-steel">Weekly training volume · 12 weeks</p>
          </div>
        </div>
      </section>

      {/* ═════ FAQ (the `faq` list above) ═════ */}
      <section className="section-y" aria-labelledby="pt-faq">
        <div className="container-site grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-12">
          <h2 id="pt-faq" className="t-h2 lg:col-span-4">
            Questions
          </h2>
          <div className="lg:col-span-7 lg:col-start-6">
            <Faq items={faq} />
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
