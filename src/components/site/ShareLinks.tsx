"use client";

/**
 * Share buttons on articles: X, LinkedIn, Facebook and Copy link.
 */
import { useState } from "react";

export function ShareLinks({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const cls = "border border-[#d0d0cb] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.14em] hover:border-carbon";
  return (
    <div className="flex flex-wrap gap-2">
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
