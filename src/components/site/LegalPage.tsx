/**
 * Shared layout for the Privacy and Terms pages (heading, date, text).
 */
export function LegalPage({ label, title, updated, children }: { label: string; title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <section className="pb-12 pt-36 sm:pt-44">
        <div className="container-site">
          <p className="enter label-mono text-gold">{label}</p>
          <h1 className="enter t-h1 mt-5 [--i:1]">{title}</h1>
          <p className="enter mt-5 text-[14px] text-steel [--i:2]">Last updated {updated}</p>
        </div>
      </section>
      <section className="border-t rule pb-[clamp(72px,9vw,128px)] pt-[clamp(40px,5vw,72px)]">
        <div className="container-site">
          <div className="prose-elite max-w-[720px]">
            <p className="border-l-2 border-gold bg-charcoal px-4 py-3 text-[15px]">
              Template text. Have this reviewed and completed with your business details before launch.
            </p>
            {children}
          </div>
        </div>
      </section>
    </>
  );
}
