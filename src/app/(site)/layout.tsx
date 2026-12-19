/**
 * PUBLIC SITE LAYOUT — every public page is wrapped in the Header (top
 * navigation) and Footer. Admin pages do NOT use this layout.
 */
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MotionRoot } from "@/components/site/MotionRoot";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <MotionRoot />
    </>
  );
}
