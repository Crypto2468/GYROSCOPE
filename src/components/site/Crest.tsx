/**
 * HOME HERO CREST — the gold "CL" monogram inside a ring of words
 * ("PERFORMANCE ELITE · CHRIS LABROOY · LONDON ·") that turns very slowly.
 * It stays fully on screen at every size and stands still for visitors who
 * prefer reduced motion. Speed: ".crest-spin" in globals.css.
 * EDIT HERE: change RING_TEXT to change the words around the ring.
 */
import { cn } from "@/lib/cn";

const RING_TEXT = "PERFORMANCE ELITE · CHRIS LABROOY · LONDON · EST. 2026 · ";

export function Crest({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("crest aspect-square", className)}>
      <div className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgba(200,164,92,0.16),transparent_70%)]" />
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
        <defs>
          <path id="crest-ring" d="M200,200 m-164,0 a164,164 0 1,1 328,0 a164,164 0 1,1 -328,0" />
          <linearGradient id="crest-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f6e6b4" />
            <stop offset="50%" stopColor="#c8a45c" />
            <stop offset="100%" stopColor="#a8863f" />
          </linearGradient>
        </defs>
        {/* Outer and inner fine rings (static) */}
        <circle cx="200" cy="200" r="196" fill="none" stroke="rgba(200,164,92,0.55)" strokeWidth="1" />
        <circle cx="200" cy="200" r="132" fill="none" stroke="rgba(200,164,92,0.35)" strokeWidth="1" />
        {/* Slowly turning ring of words and tick marks */}
        <g className="crest-spin">
          <text fill="rgba(236,229,214,0.75)" style={{ fontFamily: "var(--font-mono)", fontSize: 15, letterSpacing: "5.2px", fontWeight: 500 }}>
            <textPath href="#crest-ring" textLength="1020" lengthAdjust="spacing">
              {RING_TEXT}
            </textPath>
          </text>
          {Array.from({ length: 60 }, (_, i) => (
            <line
              key={i}
              x1="200"
              y1={i % 5 === 0 ? 10 : 13}
              x2="200"
              y2="18"
              stroke="rgba(200,164,92,0.6)"
              strokeWidth={i % 5 === 0 ? 1.4 : 0.7}
              transform={`rotate(${i * 6} 200 200)`}
            />
          ))}
        </g>
        {/* Monogram (static) */}
        <text
          x="200"
          y="236"
          textAnchor="middle"
          fill="url(#crest-gold)"
          style={{ fontFamily: "var(--font-display)", fontSize: 112, fontWeight: 600, fontStyle: "italic", fontVariationSettings: '"opsz" 12' }}
        >
          CL
        </text>
        <line x1="150" y1="262" x2="250" y2="262" stroke="rgba(200,164,92,0.6)" strokeWidth="1" />
      </svg>
    </div>
  );
}
