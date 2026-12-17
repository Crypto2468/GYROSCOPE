/** Large decorative gyroscope drawing, slowly rotating (paused for reduced motion). */
export function Gimbal({ className }: { className?: string }) {
  return (
    <svg viewBox="-200 -200 400 400" aria-hidden className={className}>
      <g className="origin-center animate-[spin_60s_linear_infinite] motion-reduce:animate-none">
        <circle cx="0" cy="0" r="170" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
        <ellipse cx="0" cy="0" rx="170" ry="58" fill="none" stroke="var(--color-gold)" strokeWidth="1.4" transform="rotate(-28)" />
        <ellipse cx="0" cy="0" rx="58" ry="170" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" transform="rotate(-28)" />
        <line x1="0" y1="-198" x2="0" y2="198" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </g>
      <circle cx="0" cy="0" r="4" fill="var(--color-gold)" />
    </svg>
  );
}
