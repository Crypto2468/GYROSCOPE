/** Shown when the backend can't be reached. Keeps the rest of the page working. */
export function LoadError({ what = "articles" }: { what?: string }) {
  return (
    <div role="alert" data-testid="load-error" className="border-l-2 border-gold/60 py-2 pl-5">
      <p className="t-body">We couldn’t load the {what} just now.</p>
      <p className="mt-1 text-[14px] text-steel">Please refresh the page, or try again in a minute.</p>
    </div>
  );
}
