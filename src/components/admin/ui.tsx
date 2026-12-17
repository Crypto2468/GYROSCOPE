/**
 * Shared admin building blocks: page header, panels, status pills, input
 * styles, field error text and a date formatter.
 */
import { cn } from "@/lib/cn";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-4 border-b border-graphite px-5 py-7 sm:flex-row sm:items-end sm:justify-between lg:px-10">
      <div>
        <h1 className="display text-[32px] leading-none sm:text-[44px]">{title}</h1>
        {description && <p className="mt-3 text-[14px] text-steel">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({ title, children, className, action }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={cn("border border-graphite bg-carbon", className)}>
      {title && (
        <div className="flex items-center justify-between border-b border-graphite px-5 py-3.5">
          <h2 className="label-mono text-steel">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const tones = {
  Published: "border-gold/40 text-gold",
  Draft: "border-steel/50 text-ash",
  Scheduled: "border-[#7cc7ff]/50 text-[#9dd5ff]",
  NEW: "border-gold/40 text-gold",
  CONTACTED: "border-[#7cc7ff]/50 text-[#9dd5ff]",
  CLOSED: "border-steel/50 text-steel",
} as const;

export function StatusPill({ status }: { status: keyof typeof tones }) {
  const label = status === "NEW" ? "New" : status === "CONTACTED" ? "Contacted" : status === "CLOSED" ? "Closed" : status;
  return <span className={cn("inline-block border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em]", tones[status])}>{label}</span>;
}

export const inputCls =
  "w-full border border-graphite bg-charcoal px-3.5 py-2.5 text-[16px] text-white placeholder:text-steel outline-none focus:border-gold aria-[invalid=true]:border-danger";
export const labelCls = "mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-steel";

export function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return <p id={id} className="mt-1.5 text-[13px] text-danger-soft">{msg}</p>;
}

export function fmt(d: Date | string | null | undefined, withTime = false) {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Europe/London",
  });
}
