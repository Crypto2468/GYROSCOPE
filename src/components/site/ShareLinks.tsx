"use client";

/**
 * Share links on articles: X, LinkedIn, Facebook and Copy link.
 */
import { useState } from "react";

export function ShareLinks({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const cls = "flex min-h-11 items-center text-[12.5px] font-medium uppercase tracking-[0.16em] text-ash transition-colors hover:text-gold";
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-1">
      <a className={cls} href={`https://x.com/intent/post?url=${enc(url)}&text=${enc(title)}`} target="_blank" rel="noopener noreferrer">X</a>
      <a className={cls} href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a className={cls} href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      <button
        type="button"
        className={cls}
        onClick={() => navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })}
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
