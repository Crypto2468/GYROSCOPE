import { Photo } from "@/components/ui/Photo";
import { MaskLines } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";

/** Interior page hero: photo, mono label, big headline, intro text. */
export function PageHero({
  label,
  lines,
  intro,
  image,
  imageAlt = "",
  children,
}: {
  label: string;
  lines: string[];
  intro?: string;
  image?: string;
  imageAlt?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative flex min-h-[640px] flex-col justify-end overflow-hidden bg-carbon pb-20 pt-40 sm:min-h-[720px]">
      {image && <Photo src={image} alt={imageAlt} fill priority sizes="100vw" />}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,11,12,0.94)_0%,rgba(11,11,12,0.6)_55%,rgba(11,11,12,0.3)_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-carbon to-transparent" />
      <div className="container-site relative">
        <SectionLabel tone="accent">{label}</SectionLabel>
        <h1 className="display mt-7 text-[clamp(36px,10vw,150px)] leading-[0.86]">
          <MaskLines lines={lines} />
        </h1>
        {intro && <p className="mt-8 max-w-[560px] text-[17px] sm:text-[19px] leading-relaxed text-ash">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
