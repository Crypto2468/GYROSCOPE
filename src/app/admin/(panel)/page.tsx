/**
 * ADMIN DASHBOARD (/admin)
 * Counts (published, drafts, scheduled, categories, views, new enquiries),
 * quick actions, a 30-day views chart, recently published, recently edited and
 * most-read articles. Data comes from getDashboard() in src/lib/admin-data.ts.
 */
import Link from "next/link";
import { FilePlus2, ImagePlus, Inbox, Tags } from "lucide-react";
import { getDashboard, displayStatus } from "@/lib/admin-data";
import { PageHeader, Panel, StatusPill, fmt } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };
export const instant = false;

export default async function Dashboard() {
  const d = await getDashboard();
  const stats = [
    { label: "Published", value: d.counts.published, href: "/admin/posts?status=published", testid: "stat-published" },
    { label: "Drafts", value: d.counts.drafts, href: "/admin/posts?status=draft", testid: "stat-drafts" },
    { label: "Scheduled", value: d.counts.scheduled, href: "/admin/posts?status=scheduled", testid: "stat-scheduled" },
    { label: "Categories", value: d.counts.categories, href: "/admin/categories", testid: "stat-categories" },
    { label: "Total views", value: d.counts.views, href: "/admin/posts", testid: "stat-views" },
    { label: "New enquiries", value: d.counts.newEnquiries, href: "/admin/enquiries?status=new", testid: "stat-enquiries" },
  ];
  const max = Math.max(1, ...d.trend.map((t) => t.views));
  const total30 = d.trend.reduce((a, t) => a + t.views, 0);

  return (
    <>
      <PageHeader title="Dashboard" description="Your Journal at a glance." />
      <div className="space-y-6 px-5 py-8 lg:px-10">
        <div className="grid grid-cols-2 gap-px bg-graphite md:grid-cols-3 xl:grid-cols-6">
          {stats.map((s) => (
            <Link key={s.label} href={s.href} data-testid={s.testid} className="bg-carbon p-5 transition-colors hover:bg-charcoal">
              <p className="label-mono text-steel">{s.label}</p>
              <p className="display mt-3 text-[48px] leading-none">{s.value.toLocaleString("en-GB")}</p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <Panel title="Quick actions">
            <div className="grid grid-cols-2 gap-px bg-graphite">
              {[
                { href: "/admin/posts/new", label: "Write article", Icon: FilePlus2 },
                { href: "/admin/media", label: "Upload images", Icon: ImagePlus },
                { href: "/admin/categories", label: "Categories", Icon: Tags },
                { href: "/admin/enquiries", label: "Enquiries", Icon: Inbox },
              ].map(({ href, label, Icon }) => (
                <Link key={href} href={href} className="flex flex-col gap-6 bg-carbon p-5 text-[14px] hover:bg-charcoal hover:text-volt">
                  <Icon size={20} aria-hidden />
                  {label}
                </Link>
              ))}
            </div>
          </Panel>

          <Panel title="Views, last 30 days" className="xl:col-span-2" action={<span className="font-mono text-[12px] text-white">{total30.toLocaleString("en-GB")}</span>}>
            <div className="flex h-[180px] items-end gap-[3px] px-5 pb-4 pt-6" role="img" aria-label={`${total30} article views in the last 30 days`}>
              {d.trend.map((t) => (
                <div key={t.date} className="group relative flex h-full flex-1 items-end">
                  <div className="w-full bg-volt/80 group-hover:bg-volt" style={{ height: `${Math.max(2, (t.views / max) * 100)}%`, opacity: t.views ? 1 : 0.25 }} />
                  <span className="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap bg-white px-1.5 py-0.5 font-mono text-[10px] text-carbon group-hover:block">
                    {t.date.slice(5)}: {t.views}
                  </span>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Panel title="Recently published" action={<Link href="/admin/posts?status=published" className="text-[13px] text-ash hover:text-volt">All</Link>}>
            <ul className="divide-y divide-graphite" data-testid="recent-published">
              {d.recentPublished.length === 0 && <li className="px-5 py-6 text-[14px] text-steel">Nothing published yet.</li>}
              {d.recentPublished.map((p) => (
                <li key={p.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <Link href={`/admin/posts/${p.id}`} className="block truncate text-[15px] hover:text-volt">{p.title}</Link>
                    <p className="mt-0.5 text-[12px] text-steel">{p.category?.name ?? "Uncategorised"} · {fmt(p.publishedAt)}</p>
                  </div>
                  <span className="font-mono text-[12px] text-ash">{p.viewCount} views</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Recently edited">
            <ul className="divide-y divide-graphite">
              {d.recentlyEdited.map((p) => (
                <li key={p.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <Link href={`/admin/posts/${p.id}`} className="block truncate text-[15px] hover:text-volt">{p.title}</Link>
                    <p className="mt-0.5 text-[12px] text-steel">Edited {fmt(p.updatedAt, true)}</p>
                  </div>
                  <StatusPill status={displayStatus(p)} />
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        {d.top.length > 0 && (
          <Panel title="Most read">
            <ol className="divide-y divide-graphite">
              {d.top.map((p, i) => (
                <li key={p.id} className="flex items-center gap-4 px-5 py-3">
                  <span className="w-6 font-mono text-[12px] text-steel">{String(i + 1).padStart(2, "0")}</span>
                  <a href={`/journal/${p.slug}`} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-[15px] hover:text-volt">{p.title}</a>
                  <span className="font-mono text-[12px] text-ash">{p.viewCount}</span>
                </li>
              ))}
            </ol>
          </Panel>
        )}
      </div>
    </>
  );
}
