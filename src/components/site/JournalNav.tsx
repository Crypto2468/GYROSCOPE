/**
 * JOURNAL CATEGORY TABS — "All" plus each category that has published
 * articles, with article counts. Plain text tabs; the current one is gold
 * and underlined.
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
          "inline-flex min-h-11 items-center gap-2 border-b px-1 text-[12.5px] font-medium uppercase tracking-[0.14em] transition-colors",
          on ? "border-gold text-gold" : "border-transparent text-ash hover:text-bone",
        )}
      >
        {label}
        {count !== undefined && <span className="text-steel">{count}</span>}
      </Link>
    </li>
  );
  return (
    <nav aria-label="Journal categories">
      <ul className="flex gap-x-6 overflow-x-auto [scrollbar-width:none] md:flex-wrap">
        {item("/journal", "All", !active)}
        {categories.filter((c) => c.count > 0).map((c) => item(`/journal/category/${c.slug}`, c.name, active === c.slug, c.count))}
      </ul>
    </nav>
  );
}
