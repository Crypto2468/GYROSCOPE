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
import { EnquiryForm, EnquiryFormSkeleton } from "@/components/site/EnquiryForm";
import { Reveal } from "@/components/ui/Reveal";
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
    /* ═════ GET STARTED — heading, form, then the steps and contact details ═════ */
    <section className="pb-[clamp(72px,9vw,128px)] pt-36 sm:pt-44">
      <div className="container-site grid grid-cols-1 gap-x-20 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="enter label-mono text-gold">Get started</p>
          <h1 className="enter t-h1 mt-5 text-[clamp(38px,5.2vw,72px)] [--i:1]">
            Book your free <em>consultation.</em>
          </h1>
          <p className="enter t-lead mt-6 [--i:2]">
            No contracts to sign today and no hard sell. Just a proper conversation about where you are and where you want to be.
          </p>

          <ol className="mt-12 hidden border-t rule lg:block">
            {steps.map(([t, d], i) => (
              <li key={t} style={{ "--i": i + 3 } as React.CSSProperties} className="enter grid grid-cols-[40px_1fr] gap-2 border-b rule py-5">
                <span className="pt-1 text-[13px] tabular-nums tracking-[0.1em] text-gold">0{i + 1}</span>
                <div>
                  <p className="font-display text-[20px] leading-tight text-bone">{t}</p>
                  <p className="mt-1.5 text-[15px] text-steel">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="enter lg:col-span-6 lg:col-start-7 lg:pt-4 [--i:2]">
          <Suspense fallback={<EnquiryFormSkeleton />}>
            <PrefilledForm searchParams={props.searchParams} />
          </Suspense>
        </div>

        {/* Steps for smaller screens, after the form */}
        <ol className="border-t rule lg:hidden">
          {steps.map(([t, d], i) => (
            <Reveal as="li" key={t} index={i} className="grid grid-cols-[40px_1fr] gap-2 border-b rule py-5">
              <span className="pt-1 text-[13px] tabular-nums tracking-[0.1em] text-gold">0{i + 1}</span>
              <div>
                <p className="font-display text-[20px] leading-tight text-bone">{t}</p>
                <p className="mt-1.5 text-[15px] text-steel">{d}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal as="dl" className="grid grid-cols-1 gap-x-8 gap-y-6 text-[15.5px] sm:grid-cols-2 lg:col-span-12 lg:grid-cols-4">
          <div><dt className="text-[12px] uppercase tracking-[0.16em] text-steel">Email</dt><dd className="mt-1.5"><a href={`mailto:${site.contact.email}`} className="transition-colors hover:text-gold">{site.contact.email}</a></dd></div>
          <div><dt className="text-[12px] uppercase tracking-[0.16em] text-steel">Phone</dt><dd className="mt-1.5"><a href={`tel:${site.contact.phone.replace(/[^+\d]/g, "")}`} className="transition-colors hover:text-gold">{site.contact.phone}</a></dd></div>
          <div><dt className="text-[12px] uppercase tracking-[0.16em] text-steel">Studio</dt><dd className="mt-1.5">{site.contact.address}</dd></div>
          <div><dt className="text-[12px] uppercase tracking-[0.16em] text-steel">Hours</dt><dd className="mt-1.5">{site.contact.hours}</dd></div>
        </Reveal>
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
