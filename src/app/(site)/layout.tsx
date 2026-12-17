/**
 * PUBLIC SITE LAYOUT — every public page is wrapped in the Header (top
 * navigation) and Footer, plus the first-visit intro, smooth scrolling and
 * the fine film-grain texture. Admin pages do NOT use this layout.
 */
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Intro } from "@/components/site/Intro";
import { SmoothScroll } from "@/components/site/SmoothScroll";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Intro />
      <SmoothScroll />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <div className="grain" aria-hidden />
    </>
  );
}
