import { Photo } from "@/components/ui/Photo";

/**
 * Interior page hero: a photograph with the page title set low on it.
 * The LAST headline line is set in gold italic. `label` is a short eyebrow
 * (the section name); `intro` is one or two sentences; `children` holds the
 * page's main button, if it has one.
 */
export function PageHero({
  label,
  lines,
  intro,
  image,
  imageAlt = "",
  position = "center",
  children,
}: {
  label: string;
  lines: string[];
  intro?: string;
  image?: string;
  imageAlt?: string;
  /** CSS object-position for the photo, e.g. "70% center". */
  position?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative flex min-h-[min(78svh,720px)] flex-col justify-end overflow-hidden bg-carbon pb-[clamp(48px,6vw,88px)] pt-36 md:min-h-[min(70svh,680px)]">
      {image && <Photo src={image} alt={imageAlt} fill priority sizes="100vw" className="settle" style={{ objectPosition: position }} />}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/60 to-carbon/30" />
      <div className="container-site relative">
        <p className="enter label-mono text-gold">{label}</p>
        <h1 className="enter t-h1 mt-5 max-w-[12em] [--i:1]">
          {lines.map((line, i) => (
            <span key={i} className="block">
              {i === lines.length - 1 && lines.length > 1 ? <em>{line}</em> : line}
            </span>
          ))}
        </h1>
        {intro && <p className="enter t-lead mt-6 [--i:2]">{intro}</p>}
        {children && <div className="enter [--i:3]">{children}</div>}
      </div>
    </section>
  );
}
