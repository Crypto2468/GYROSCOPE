/**
 * Page numbers ("Newer / 1 2 3 / Older") under the Journal grid.
 */
import Link from "next/link";
import { cn } from "@/lib/cn";

export function Pagination({ page, pages, base }: { page: number; pages: number; base: string }) {
  if (pages <= 1) return null;
  const href = (p: number) => (p === 1 ? base : `${base}?page=${p}`);
  return (
    <nav aria-label="Pagination" className="mt-16 flex items-center justify-between border-t border-carbon pt-6 font-mono text-[12px] uppercase tracking-[0.14em]">
      {page > 1 ? <Link href={href(page - 1)} className="hover:text-slate">← Newer</Link> : <span className="text-steel">← Newer</span>}
      <ol className="flex gap-1">
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <li key={p}>
            <Link
              href={href(p)}
              aria-current={p === page ? "page" : undefined}
              className={cn("flex h-10 w-10 items-center justify-center", p === page ? "bg-carbon text-white" : "hover:bg-fog")}
            >
              {p}
            </Link>
          </li>
        ))}
      </ol>
      {page < pages ? <Link href={href(page + 1)} className="hover:text-slate">Older →</Link> : <span className="text-steel">Older →</span>}
    </nav>
  );
}
