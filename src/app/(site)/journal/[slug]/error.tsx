"use client";

/**
 * ARTICLE ERROR PAGE — shown when the content service can't be reached.
 * (A missing or unpublished article is a 404, not this page.)
 */
import { ButtonLink } from "@/components/ui/Button";

export default function ArticleError({ unstable_retry }: { error: Error; unstable_retry: () => void }) {
  return (
    <section className="flex min-h-[70svh] items-center pb-24 pt-40">
      <div className="container-site">
        <p className="label-mono text-gold">Journal</p>
        <h1 className="t-h1 mt-5 max-w-[12em]">
          We couldn’t load <em>this article.</em>
        </h1>
        <p className="t-lead mt-6">Something went wrong on our side. Please try again in a moment.</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
          <button type="button" onClick={() => unstable_retry()} className="inline-flex min-h-12 items-center justify-center bg-gold px-8 text-[13px] font-medium uppercase tracking-[0.14em] text-carbon hover:bg-gold-dim">
            Try again
          </button>
          <ButtonLink href="/journal" variant="text" arrow>Back to the Journal</ButtonLink>
        </div>
      </div>
    </section>
  );
}
