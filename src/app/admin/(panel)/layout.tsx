import { requireAdmin } from "@/lib/dal";
import { db } from "@/lib/db";
import { Sidebar } from "@/components/admin/Sidebar";
import { ToastProvider } from "@/components/admin/Toast";

// Every admin page is per-user and verified against the database on each request.
export const instant = false;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const newEnquiries = await db.enquiry.count({ where: { status: "NEW" } });
  return (
    <ToastProvider>
    <div className="lg:flex">
      <Sidebar user={user} newEnquiries={newEnquiries} />
      <div className="min-w-0 flex-1 bg-[#101113]">{children}</div>
    </div>
    </ToastProvider>
  );
}
