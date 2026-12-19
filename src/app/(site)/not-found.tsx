/**
 * 404 PAGE — shown for any address that doesn't exist, and for draft or
 * unpublished articles. EDIT HERE: the message and buttons.
 */
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    /* ═════ 404 MESSAGE ═════ */
    <section className="flex min-h-[80svh] items-center pb-24 pt-40">
      <div className="container-site">
        <p className="enter label-mono text-gold">404</p>
        <h1 className="enter t-h1 mt-5 max-w-[10em] [--i:1]">
          Page <em>not found.</em>
        </h1>
        <p className="enter t-lead mt-6 [--i:2]">The page you’re looking for has moved, or never existed. Let’s get you back on track.</p>
        <div className="enter mt-10 flex flex-col gap-3 sm:flex-row [--i:3] sm:items-center sm:gap-8">
          <ButtonLink href="/" size="lg" className="w-full sm:w-auto">Back to home</ButtonLink>
          <ButtonLink href="/journal" variant="text" arrow>Read the Journal</ButtonLink>
        </div>
      </div>
    </section>
  );
}
