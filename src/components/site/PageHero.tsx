import { Photo } from "@/components/ui/Photo";
import { MaskLines } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fitFont } from "@/lib/fit";

/**
 * Interior page hero: photo, small label, big headline, intro text.
 * The LAST headline line is set in italic metallic gold automatically, and
 * the size shrinks so each line stays on ONE line (see src/lib/fit.ts).
 */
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
      {image && (
        <div className="kenburns absolute inset-0">
          <Photo src={image} alt={imageAlt} fill priority sizes="100vw" />
        </div>
      )}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,9,8,0.95)_0%,rgba(10,9,8,0.68)_50%,rgba(10,9,8,0.3)_100%)]" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_90%_at_70%_40%,transparent_40%,rgba(10,9,8,0.7)_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-carbon to-transparent" />
      <div className="container-site relative">
        <SectionLabel tone="accent">{label}</SectionLabel>
        <h1
          className="display mt-7 leading-[0.9] [overflow-wrap:normal]"
          style={{ fontSize: fitFont(lines, 150) }}
        >
          <MaskLines
            lines={lines.map((line, i) =>
              i === lines.length - 1 && lines.length > 1 ? (
                <em key={i} className="accent gold-metal pr-[0.06em]">
                  {line}
                </em>
              ) : (
                line
              ),
            )}
          />
        </h1>
        <span aria-hidden className="hairline-gold mt-8 block w-[min(70%,380px)]" />
        {intro && <p className="mt-7 max-w-[560px] text-[17px] font-light leading-relaxed text-ash sm:text-[19px]">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
