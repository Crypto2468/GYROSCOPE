"use client";

/**
 * ADMIN SIDEBAR — navigation for the admin area, "New article" button,
 * "View site" link, the signed-in admin's name and Sign out. On phones it
 * becomes a top bar with a menu button.
 */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutGrid, FileText, Image as ImageIcon, Tags, Inbox, Users, LogOut, ExternalLink, Menu, X, Plus } from "lucide-react";
import { Wordmark } from "@/components/ui/Logo";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutGrid, exact: true },
  { href: "/admin/posts", label: "Articles", icon: FileText },
  { href: "/admin/media", label: "Media library", icon: ImageIcon },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/team", label: "Team", icon: Users },
];

export function Sidebar({ user, newEnquiries }: { user: { name: string; email: string; role: string }; newEnquiries: number }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  async function signOut() {
    setLeaving(true);
    await authClient.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col">
      <Link href="/admin/posts/new" onClick={() => setOpen(false)} className="mb-6 flex items-center justify-center gap-2 bg-gold px-4 py-3 font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-carbon hover:bg-gold-dim">
        <Plus size={16} aria-hidden /> New article
      </Link>
      <ul className="space-y-1">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? path === href : path.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn("flex items-center gap-3 px-3 py-2.5 text-[14px] transition-colors", active ? "bg-graphite text-white" : "text-ash hover:bg-charcoal hover:text-white")}
              >
                <Icon size={17} aria-hidden className={active ? "text-gold" : ""} />
                {label}
                {href === "/admin/enquiries" && newEnquiries > 0 && (
                  <span className="ml-auto bg-gold px-1.5 font-mono text-[11px] text-carbon">{newEnquiries}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto space-y-1 border-t border-graphite pt-5">
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-2.5 text-[14px] text-ash hover:text-white">
          <ExternalLink size={17} aria-hidden /> View site
        </a>
        <div className="px-3 py-2.5">
          <p className="truncate text-[14px] text-white">{user.name}</p>
          <p className="truncate text-[12px] text-steel">{user.email} · {user.role === "OWNER" ? "Owner" : "Editor"}</p>
        </div>
        <button type="button" onClick={signOut} disabled={leaving} className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-[14px] text-ash hover:text-white">
          <LogOut size={17} aria-hidden /> {leaving ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-graphite bg-carbon px-5 py-4 lg:hidden">
        <Link href="/admin"><Wordmark className="text-[16px]" /></Link>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && <div className="fixed inset-0 top-[61px] z-20 flex flex-col overflow-y-auto bg-carbon p-5 lg:hidden">{nav}</div>}
      <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 flex-col border-r border-graphite bg-carbon p-6 lg:flex">
        <Link href="/admin" className="mb-10 block"><Wordmark className="text-[18px]" /><span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Admin</span></Link>
        {nav}
      </aside>
    </>
  );
}
