/**
 * Shared layout for the Privacy and Terms pages (heading, date, text).
 */
import { SectionLabel } from "@/components/ui/SectionLabel";

export function LegalPage({ label, title, updated, children }: { label: string; title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <section className="bg-carbon pb-14 pt-36 sm:pt-44">
        <div className="container-site">
          <SectionLabel tone="accent">[ {label} ]</SectionLabel>
          <h1 className="display mt-7 text-[clamp(52px,7vw,110px)] leading-[0.9]">{title}</h1>
          <p className="mt-6 font-mono text-[12px] uppercase tracking-[0.14em] text-steel">Last updated {updated}</p>
        </div>
      </section>
      <section className="on-light bg-white text-carbon">
        <div className="container-site py-20">
          <div className="prose-gyro mx-auto max-w-[760px]">
            <p className="border-l-2 border-carbon bg-fog px-4 py-3 text-[15px]">
              Template text. Have this reviewed and completed with your business details before launch.
            </p>
            {children}
          </div>
        </div>
      </section>
    </>
  );
}
