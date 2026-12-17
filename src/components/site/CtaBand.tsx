/**
 * CALL-TO-ACTION BAND — the full-width "Start your elite era." block near the
 * bottom of most pages. Pass `title`/`text` to change it per page.
 */
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { images } from "@/content/images";
import { fitFont, words } from "@/lib/fit";

export function CtaBand({
  title = (
    <>
      Train with <em className="accent gold-metal">Chris.</em>
    </>
  ),
  text = "Book a free consultation. We’ll assess where you are, agree where you’re going, and show you the plan to get there.",
}: {
  title?: React.ReactNode;
  text?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-carbon" aria-labelledby="cta-title">
      <Photo src={images.cta} alt="" fill sizes="100vw" className="opacity-40" />
      <div className="absolute inset-0 bg-carbon/60" aria-hidden />
      <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_50%,rgba(200,164,92,0.12),transparent_70%)]" aria-hidden />
      <span aria-hidden className="hairline-gold absolute inset-x-0 top-0" />
      <div className="container-site relative py-[clamp(100px,12vw,180px)] text-center">
        <p className="label-mono text-gold">Begin</p>
        <Reveal>
          <h2
            id="cta-title"
            className="display mx-auto mt-8 max-w-[1100px] leading-[0.92]"
            style={{ fontSize: fitFont(typeof title === "string" ? words(title) : ["Train", "Chris."], 150, "min(100vw - 2 * clamp(20px, 4vw, 56px), 1100px)") }}
          >
            {title}
          </h2>
        </Reveal>
        <p className="mx-auto mt-8 max-w-[520px] text-[16px] sm:text-[18px] leading-relaxed text-ash">{text}</p>
        <ButtonLink href="/get-started" size="lg" arrow className="mt-11">
          Get started
        </ButtonLink>
      </div>
    </section>
  );
}
