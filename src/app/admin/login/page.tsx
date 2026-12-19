/**
 * ADMIN SIGN-IN PAGE (/admin/login)
 * There is deliberately NO public sign-up page. The single owner account is
 * created by hand in the Supabase dashboard (see docs/SUPABASE-SETUP.md).
 * Already signed-in admins are sent straight to the dashboard.
 */
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/ui/Logo";
import { getAdminSession } from "@/lib/dal";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata = { title: "Sign in" };
export const instant = false;

export default async function LoginPage(props: PageProps<"/admin/login">) {
  if (await getAdminSession().catch(() => null)) redirect("/admin");
  const sp = await props.searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/admin") && !sp.next.startsWith("//") ? sp.next : "/admin";
  return (
    <main className="grid grid-cols-1 min-h-dvh place-items-center px-5 py-16">
      <div className="w-full max-w-[420px]">
        <Wordmark className="text-[17px]" />
        <h1 className="display mt-12 text-[38px] leading-none sm:text-[46px]">Admin sign in</h1>
        <p className="mt-4 text-[15px] text-ash">Sign in to write and publish blog posts.</p>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
