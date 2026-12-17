/**
 * ENQUIRIES INBOX (/admin/enquiries) — consultation requests sent from the
 * Get Started form. Mark them New / Contacted / Closed, or delete them.
 */
import Link from "next/link";
import { listEnquiries } from "@/lib/admin-data";
import { PageHeader, StatusPill, fmt } from "@/components/admin/ui";
import { EnquiryActions } from "@/components/admin/EnquiryActions";
import { cn } from "@/lib/cn";

export const metadata = { title: "Enquiries" };
export const instant = false;

export default async function EnquiriesPage(props: PageProps<"/admin/enquiries">) {
  const sp = await props.searchParams;
  const status = typeof sp.status === "string" ? sp.status : undefined;
  const items = await listEnquiries(status);
  const tabs = [undefined, "new", "contacted", "closed"];
  return (
    <>
      <PageHeader title="Enquiries" description="Consultation requests from the Get Started form." />
      <div className="px-5 py-6 lg:px-10">
        <nav className="flex gap-1" aria-label="Filter">
          {tabs.map((t) => (
            <Link key={t ?? "all"} href={t ? `/admin/enquiries?status=${t}` : "/admin/enquiries"} className={cn("px-3.5 py-2 text-[13px] capitalize", status === t ? "bg-graphite text-white" : "text-ash hover:text-white")}>
              {t ?? "All"}
            </Link>
          ))}
        </nav>
        <ul className="mt-6 space-y-3" data-testid="enquiries">
          {items.length === 0 && <li className="border border-graphite p-8 text-center text-steel">No enquiries here yet.</li>}
          {items.map((q) => (
            <li key={q.id} className="border border-graphite bg-carbon p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <p className="text-[17px] font-medium">{q.name}</p>
                    <StatusPill status={q.status} />
                  </div>
                  <p className="mt-1 text-[14px] text-ash">
                    <a href={`mailto:${q.email}`} className="hover:text-volt">{q.email}</a>
                    {q.phone && <> · <a href={`tel:${q.phone}`} className="hover:text-volt">{q.phone}</a></>}
                  </p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-steel">{q.goal} · {fmt(q.createdAt, true)}</p>
                </div>
                <EnquiryActions id={q.id} status={q.status} />
              </div>
              {q.message && <p className="mt-4 whitespace-pre-line border-t border-graphite pt-4 text-[15px] text-ash">{q.message}</p>}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
