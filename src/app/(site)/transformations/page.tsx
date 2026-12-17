import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { CtaBand } from "@/components/site/CtaBand";
import { StoryGrid } from "@/components/site/StoryGrid";
import { TestimonialSlider } from "@/components/site/TestimonialSlider";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { stories, testimonials } from "@/content/stories";
import { images } from "@/content/images";

export const metadata: Metadata = {
  title: "Transformations",
  description: "How GYROSCOPE presents client transformations: goals, journeys, measured results and testimonials.",
};

export default function TransformationsPage() {
  return (
    <>
      <PageHero
        label="[ Transformations ]"
        lines={["Measured", "change."]}
        intro="Every story here follows the same method: assess, build, load, sustain. Real progress, tracked week by week."
        image={images.demoPairs[0].after}
      >
        <div className="mt-8 max-w-xl">
          <DemoBadge />
          <p className="mt-4 text-[14px] leading-relaxed text-steel">
            The stories and photos on this page are demonstration content using stock imagery. They show how real client results
            will be presented and will be replaced with consented client stories.
          </p>
        </div>
      </PageHero>

      <section className="bg-carbon" aria-label="Client stories">
        <div className="container-site section-y">
          <StoryGrid stories={stories} />
        </div>
      </section>

      <section className="border-t border-graphite bg-charcoal" aria-labelledby="voices">
        <div className="container-site section-y">
          <SectionLabel className="mb-10">
            <span id="voices">Testimonials</span>
          </SectionLabel>
          <TestimonialSlider items={testimonials} />
        </div>
      </section>

      <CtaBand title="Your story starts here." />
    </>
  );
}
