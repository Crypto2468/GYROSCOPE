/**
 * ADMIN ROOT LAYOUT — dark background for every /admin page and tells search
 * engines never to index the admin area.
 */
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Performance Elite Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-carbon text-white">{children}</div>;
}
