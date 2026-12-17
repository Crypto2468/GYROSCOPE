/**
 * PERSONAL TRAINING PAGE (/personal-training)
 * Sections: Hero → What's included → Five steps to start → Sample progress
 * report → FAQ → Call to action.
 * EDIT HERE: the `steps`, `features` and `faq` lists near the top of this file
 * hold most of the text; headings are in the JSX below.
 */
import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { CtaBand } from "@/components/site/CtaBand";
import { ButtonLink } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Photo";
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
    image: images.ptPlan,
  },
  {
    key: "coaching",
    title: "One-to-one coaching",
    text: "The same coach for every session. They learn how you move, how you respond and what keeps you going, and they own the result with you.",
    points: ["Dedicated coach", "Technique on every rep", "Support between sessions"],
    image: images.ptSpot,
  },
  {
    key: "strength",
    title: "Strength & conditioning",
    text: "Strength is the foundation of everything we do. Conditioning work is added to support your goal, never to simply make you tired.",
    points: ["Squat, hinge, press, pull", "Progressive overload", "Conditioning with purpose"],
    image: images.method,
  },
  {
    key: "tracking",
    title: "Progress tracking",
    text: "Body composition, strength, measurements, photos, sleep and steps. We track what matters so decisions are made from data, not feelings.",
    points: ["Weekly check-ins", "4-weekly progress reviews", "Clear, visual reports"],
    image: images.ptConsult,
  },
  {
    key: "nutrition",
    title: "Nutrition guidance",
    text: "Practical, flexible nutrition built around food you enjoy. Targets set from your real intake and adjusted from your results.",
    points: ["Personal targets", "Simple meal structures", "Eating out and travel strategies"],
    image: images.programmes["nutrition-guidance"],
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
      >
        <div className="mt-10">
          <ButtonLink href="/get-started?programme=personal-training" size="lg" arrow>
            Book a free consultation
          </ButtonLink>
        </div>
      </PageHero>

      {/* How it works */}
      {/* ═════ FIVE STEPS TO START (the `steps` list above) ═════ */}
      <section className="on-light bg-fog text-carbon" aria-labelledby="how">
        <div className="container-site section-y">
          <SectionLabel index="01" tone="dark">How it works</SectionLabel>
          <h2 id="how" className="display mt-6 text-[clamp(29px,6vw,96px)]">Five steps to start.</h2>
          <ol className="mt-16 grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-3 md:gap-8 xl:grid-cols-5 xl:gap-6">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.n} delay={i * 0.07} className="relative border-t-2 border-carbon pt-6">
                <p className="font-mono text-[13px] text-slate">{s.n}</p>
                <h3 className="mt-3 font-display text-[22px] font-semibold uppercase leading-none sm:text-[26px] xl:text-[24px]">{s.title}</h3>
                <p className="mt-3.5 text-[16px] leading-relaxed text-iron">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Features */}
      {features.map((f, i) => {
        const flip = i % 2 === 1;
        return (
          /* ═════ FEATURE BLOCKS — one per item in the `features` list above ═════ */
          <section key={f.key} className={cn(i % 2 ? "bg-charcoal" : "bg-carbon")} aria-labelledby={`f-${f.key}`}>
            <div className="container-site grid grid-cols-1 items-center gap-12 py-[clamp(72px,8vw,128px)] lg:grid-cols-2 lg:gap-20">
              <div className={cn("relative aspect-[5/4] overflow-hidden bg-graphite", flip && "lg:order-2")}>
                <Photo src={f.image} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" keepColor={f.key === "nutrition"} />
              </div>
              <Reveal>
                <p className="label-mono text-gold">0{i + 1} / 05</p>
                <h2 id={`f-${f.key}`} className="display mt-5 text-[clamp(26px,4.6vw,72px)]">
                  {f.title}
                </h2>
                <p className="mt-6 max-w-xl text-[16px] sm:text-[18px] leading-relaxed text-ash">{f.text}</p>
                <ul className="mt-8 flex flex-wrap gap-2.5">
                  {f.points.map((p) => (
                    <li key={p} className="border border-graphite px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ash">
                      {p}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </section>
        );
      })}

      {/* Progress dashboard sample */}
      {/* ═════ SAMPLE PROGRESS REPORT ═════ */}
      <section className="on-light bg-white text-carbon" aria-labelledby="tracking">
        <div className="container-site section-y grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel index="02" tone="dark">Progress, made visible</SectionLabel>
            <h2 id="tracking" className="display mt-6 text-[clamp(26px,5vw,80px)]">Every four weeks, a clear report.</h2>
            <p className="mt-6 text-[16px] sm:text-[18px] leading-relaxed text-iron">
              Your coach reviews your numbers with you, explains what changed and why, and sets the next phase. You always know
              exactly where you stand.
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <div className="border border-[#ddd5c4] bg-bone p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#ddd5c4] pb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-slate">
                <span>Progress review · Weeks 5–8</span>
                <span>Sample</span>
              </div>
              <dl className="grid grid-cols-2 gap-px bg-[#ddd5c4]">
                {metrics.map((m) => (
                  <div key={m.label} className="bg-bone py-6 pr-4 odd:pr-6 even:pl-6">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-slate">{m.label}</dt>
                    <dd className="mt-2 font-display text-[30px] sm:text-[44px] font-semibold leading-none">{m.value}</dd>
                    <dd className="mt-2 inline-block bg-carbon px-2 py-1 font-mono text-[11px] text-gold">{m.delta}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6" aria-hidden>
                <div className="flex h-24 items-end gap-1.5">
                  {[38, 44, 41, 52, 55, 58, 63, 66, 64, 72, 78, 84].map((h, i) => (
                    <div key={i} className={cn("flex-1", i >= 8 ? "bg-carbon" : "bg-[#cfc6b3]")} style={{ height: `${h}%` }} />
                  ))}
                </div>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-slate">Weekly training volume · 12 weeks</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      {/* ═════ FAQ (the `faq` list above) ═════ */}
      <section className="bg-carbon" aria-labelledby="pt-faq">
        <div className="container-site section-y grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionLabel index="03">Questions</SectionLabel>
            <h2 id="pt-faq" className="display mt-6 text-[clamp(26px,5vw,80px)]">FAQ</h2>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            {faq.map((f) => (
              <details key={f.q} className="group border-t border-graphite py-6 last:border-b">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-[22px] sm:text-[28px] font-semibold uppercase leading-tight">
                  {f.q}
                  <span aria-hidden className="font-mono text-[20px] text-gold transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 max-w-2xl text-[16px] sm:text-[17px] leading-relaxed text-ash">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
