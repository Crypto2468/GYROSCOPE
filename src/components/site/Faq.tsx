/**
 * FAQ ACCORDION — native <details> elements: work without JavaScript, open
 * and close with the keyboard, and are announced correctly by screen readers.
 */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="border-b rule">
      {items.map((f) => (
        <details key={f.q} className="group border-t rule">
          <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-[clamp(20px,2.2vw,26px)] leading-snug text-bone marker:content-none [&::-webkit-details-marker]:hidden">
            {f.q}
            <span aria-hidden className="relative h-4 w-4 shrink-0 text-gold">
              <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
              <span className="absolute inset-y-0 left-1/2 w-px bg-current transition-transform duration-300 group-open:rotate-90" />
            </span>
          </summary>
          <p className="enter t-body max-w-[40em] pb-7 pr-10">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
