/**
 * Page numbers ("Newer / 1 2 3 / Older") under the Journal grid.
 */
import Link from "next/link";
import { cn } from "@/lib/cn";

export function Pagination({ page, pages, base }: { page: number; pages: number; base: string }) {
  if (pages <= 1) return null;
  const href = (p: number) => (p === 1 ? base : `${base}?page=${p}`);
  const edge = "flex min-h-11 items-center text-[12.5px] font-medium uppercase tracking-[0.16em]";
  return (
    <nav aria-label="Pagination" className="mt-16 flex items-center justify-between border-t rule pt-6">
      {page > 1 ? <Link href={href(page - 1)} className={cn(edge, "transition-colors hover:text-gold")}>← Newer</Link> : <span className={cn(edge, "text-slate")}>← Newer</span>}
      <ol className="flex gap-1">
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <li key={p}>
            <Link
              href={href(p)}
              aria-current={p === page ? "page" : undefined}
              className={cn("flex h-11 w-11 items-center justify-center text-[14px] transition-colors", p === page ? "text-gold underline underline-offset-8" : "text-ash hover:text-bone")}
            >
              {p}
            </Link>
          </li>
        ))}
      </ol>
      {page < pages ? <Link href={href(page + 1)} className={cn(edge, "transition-colors hover:text-gold")}>Older →</Link> : <span className={cn(edge, "text-slate")}>Older →</span>}
    </nav>
  );
}
