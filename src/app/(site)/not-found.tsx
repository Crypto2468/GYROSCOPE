/**
 * 404 PAGE — shown for any address that doesn't exist, and for draft or
 * unpublished articles. EDIT HERE: the message and buttons.
 */
import { ButtonLink } from "@/components/ui/Button";
import { Crest } from "@/components/site/Crest";

export default function NotFound() {
  return (
    /* ═════ 404 MESSAGE ═════ */
    <section className="bg-carbon pb-28 pt-40">
      <div className="container-site grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="label-mono text-gold">404 — Page not found</p>
          <h1 className="display mt-7 text-[clamp(36px,9vw,140px)] leading-[0.88]">Page not found.</h1>
          <p className="mt-6 max-w-[440px] text-[16px] sm:text-[18px] text-ash">The page you’re looking for has moved, or never existed. Let’s get you back on track.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/">Back to home</ButtonLink>
            <ButtonLink href="/journal" variant="ghost">Read the Journal</ButtonLink>
          </div>
        </div>
        <div className="hidden justify-center lg:flex"><Crest className="relative w-[420px] opacity-70" /></div>
      </div>
    </section>
  );
}
