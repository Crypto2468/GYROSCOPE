/**
 * GET STARTED / CONTACT PAGE (/get-started)
 * Left: intro, the four "what happens next" steps and contact details.
 * Right: the consultation form (src/components/site/EnquiryForm.tsx).
 * Opening /get-started?programme=<slug> pre-fills the goal and message.
 * Submissions are saved to the database and appear in /admin/enquiries.
 * EDIT HERE: the `steps` list and headings below. Contact details come from
 * src/content/site.ts.
 */
import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { getProgramme } from "@/content/programmes";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Get started",
  description: "Book a free, no-pressure consultation with a Performance Elite coach. We’ll assess where you are and show you the plan.",
  alternates: { canonical: "/get-started" },
};

const goalFor: Record<string, string> = {
  "strength-training": "Get stronger",
  "weight-management": "Lose body fat",
  "body-transformation": "Body transformation",
  "nutrition-guidance": "Nutrition support",
  "fitness-coaching": "Improve health and fitness",
};

const steps = [
  ["Tell us about you", "Two minutes. Your goal, your schedule, anything we should know."],
  ["We call you back", "A coach contacts you within one working day to book a time."],
  ["Free consultation", "45 minutes, in the studio or on video. Assessment, goals and a plan."],
  ["Decide, no pressure", "If it fits, we start. If not, you leave with a clear next step anyway."],
];

export default function GetStartedPage(props: PageProps<"/get-started">) {
  return (
    /* ═════ GET STARTED — intro, steps, contact details and the form ═════ */
    <section className="bg-carbon pb-24 pt-36 sm:pt-44">
      <div className="container-site grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-x-16 lg:gap-y-0">
        <div className="lg:col-span-5 lg:row-start-1">
          <SectionLabel tone="accent">Get started</SectionLabel>
          <h1 className="display mt-7 text-[clamp(26px,8.2vw,80px)] leading-[0.92] lg:text-[clamp(34px,3.2vw,46px)]">Book your free consultation.</h1>
          <p className="mt-8 max-w-[460px] text-[16px] sm:text-[18px] leading-relaxed text-ash">
            No contracts to sign today and no hard sell. Just a proper conversation about where you are and where you want to be.
          </p>
        </div>
        <div className="order-2 lg:order-none lg:col-span-5 lg:row-start-2">
          <ol className="space-y-6 border-t border-graphite pt-8 lg:mt-12">
            {steps.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[48px_1fr] gap-2">
                <span className="font-mono text-[13px] text-gold">0{i + 1}</span>
                <div>
                  <p className="font-display text-[22px] font-semibold uppercase">{t}</p>
                  <p className="mt-1 text-[15px] text-steel">{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <dl className="mt-12 grid grid-cols-1 gap-5 border-t border-graphite pt-8 text-[15px] sm:grid-cols-2">
            <div><dt className="label-mono text-steel">Email</dt><dd className="mt-1"><a href={`mailto:${site.contact.email}`} className="hover:text-gold">{site.contact.email}</a></dd></div>
            <div><dt className="label-mono text-steel">Phone</dt><dd className="mt-1"><a href={`tel:${site.contact.phone.replace(/[^+\d]/g, "")}`} className="hover:text-gold">{site.contact.phone}</a></dd></div>
            <div><dt className="label-mono text-steel">Studio</dt><dd className="mt-1">{site.contact.address}</dd></div>
            <div><dt className="label-mono text-steel">Hours</dt><dd className="mt-1">{site.contact.hours}</dd></div>
          </dl>
        </div>
        <div className="order-1 lg:order-none lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
          <div className="border border-graphite bg-charcoal/40 p-6 sm:p-10">
            <Suspense fallback={<EnquiryForm />}>
              <PrefilledForm searchParams={props.searchParams} />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}

async function PrefilledForm({ searchParams }: { searchParams: PageProps<"/get-started">["searchParams"] }) {
  const sp = await searchParams;
  const slug = typeof sp.programme === "string" ? sp.programme : undefined;
  const programme = slug ? getProgramme(slug) : undefined;
  return (
    <EnquiryForm
      defaultGoal={slug ? goalFor[slug] : undefined}
      defaultMessage={programme ? `I’m interested in ${programme.name}.` : undefined}
    />
  );
}
