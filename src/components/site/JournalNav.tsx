/**
 * JOURNAL CATEGORY TABS — "All" plus each category that has published
 * articles, with article counts.
 */
import Link from "next/link";
import { cn } from "@/lib/cn";

export function JournalNav({
  categories,
  active,
}: {
  categories: { name: string; slug: string; count: number }[];
  active?: string;
}) {
  const item = (href: string, label: string, on: boolean, count?: number) => (
    <li key={href} className="shrink-0">
      <Link
        href={href}
        aria-current={on ? "page" : undefined}
        className={cn(
          "inline-flex items-center gap-2 border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors",
          on ? "border-carbon bg-carbon text-white" : "border-[#d6cdb9] text-iron hover:border-carbon",
        )}
      >
        {label}
        {count !== undefined && <span className={on ? "text-gold" : "text-steel"}>{count}</span>}
      </Link>
    </li>
  );
  return (
    <nav aria-label="Journal categories">
      <ul className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] md:flex-wrap">
        {item("/journal", "All", !active)}
        {categories.filter((c) => c.count > 0).map((c) => item(`/journal/category/${c.slug}`, c.name, active === c.slug, c.count))}
      </ul>
    </nav>
  );
}
