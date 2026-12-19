/**
 * ADMIN TOP BAR — logo, link to the posts list, "New post" button, link to
 * the live site, the signed-in admin's name and Sign out.
 */
import Link from "next/link";
import { ExternalLink, LogOut, Plus } from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { Wordmark } from "@/components/ui/Logo";

export function AdminBar({ user }: { user: { email: string | null } }) {
  return (
    <header className="sticky top-0 z-30 border-b border-graphite bg-carbon/95 backdrop-blur">
      <div className="flex h-[60px] items-center gap-3 px-5 lg:px-10">
        <Link href="/admin" className="text-bone" aria-label="Admin home">
          <Wordmark className="text-[13px] sm:text-[15px]" />
        </Link>
        <span className="hidden border border-graphite px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-steel sm:inline">Admin</span>
        <nav aria-label="Admin" className="ml-auto flex items-center gap-1 sm:gap-3">
          <Link href="/journal" target="_blank" className="hidden items-center gap-1.5 px-2 py-2 text-[13px] text-ash hover:text-gold sm:flex">
            View blog <ExternalLink size={13} aria-hidden />
          </Link>
          <Link href="/admin/posts/new" className="flex items-center gap-1.5 bg-gold px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-carbon hover:bg-gold-dim">
            <Plus size={14} aria-hidden /> New post
          </Link>
          <span className="hidden px-2 text-[13px] text-steel md:block">{user.email}</span>
          <form action={signOut}>
            <button type="submit" className="flex items-center gap-1.5 px-2 py-2 text-[13px] text-ash hover:text-white" data-testid="sign-out">
              <LogOut size={14} aria-hidden /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
