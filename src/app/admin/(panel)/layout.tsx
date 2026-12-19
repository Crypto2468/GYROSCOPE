import { requireAdmin } from "@/lib/dal";
import { AdminBar } from "@/components/admin/AdminBar";
import { ToastProvider } from "@/components/admin/Toast";

// Every admin page is per-user and checked on each request (session + backend owner check).
export const instant = false;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <ToastProvider>
      <AdminBar user={user} />
      <div className="min-w-0 bg-[#0f0d0b]">{children}</div>
    </ToastProvider>
  );
}
