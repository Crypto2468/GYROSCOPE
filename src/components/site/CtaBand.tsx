/**
 * CALL-TO-ACTION BAND — the full-width photo block near the bottom of most
 * pages. Pass `title`/`text` to change it per page. When `title` is a string,
 * its last word is set in gold italic.
 */
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { images } from "@/content/images";

function accentLast(title: string) {
  const parts = title.split(" ");
  const last = parts.pop();
  return (
    <>
      {parts.join(" ")} <em>{last}</em>
    </>
  );
}

export function CtaBand({
  title = (
    <>
      Train with <em>Chris.</em>
    </>
  ),
  text = "Book a free consultation. We’ll assess where you are, agree where you’re going, and show you the plan to get there.",
}: {
  title?: React.ReactNode;
  text?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-carbon" aria-labelledby="cta-title">
      <Photo src={images.cta} alt="" fill sizes="100vw" className="opacity-45" />
      <div className="absolute inset-0 bg-gradient-to-b from-carbon via-carbon/55 to-carbon/80" aria-hidden />
      <div className="container-site relative py-[clamp(96px,13vw,200px)] text-center">
        <Reveal as="h2" id="cta-title" className="t-h1 mx-auto max-w-[14em]">
          {typeof title === "string" ? accentLast(title) : title}
        </Reveal>
        <Reveal as="p" index={1} className="mx-auto mt-6 max-w-[30em] text-[17px] leading-relaxed text-ash sm:text-[18px]">{text}</Reveal>
        <Reveal index={2} className="mt-10">
          <ButtonLink href="/get-started" size="lg" arrow className="w-full sm:w-auto">
            Get started
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
