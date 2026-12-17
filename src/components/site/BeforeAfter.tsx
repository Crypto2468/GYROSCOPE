"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";

/** Draggable before/after comparison. Keyboard accessible via a range input. */
export function BeforeAfter({
  before,
  after,
  beforeLabel = "Week 00",
  afterLabel,
  alt,
  sizes = "(min-width:1024px) 55vw, 100vw",
}: {
  before: string;
  after: string;
  beforeLabel?: string;
  afterLabel: string;
  alt: string;
  sizes?: string;
}) {
  const [pos, setPos] = useState(50);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  // Pointer events work the same for mouse, touch (iOS/Android) and pen.
  const moveTo = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  return (
    <div
      ref={box}
      className="relative aspect-[4/5] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden bg-charcoal outline-offset-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold sm:aspect-[6/5]"
      onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); moveTo(e.clientX); }}
      onPointerMove={(e) => { if (dragging.current) moveTo(e.clientX); }}
      onPointerUp={() => { dragging.current = false; }}
      onPointerCancel={() => { dragging.current = false; }}
    >
      <Image src={after} alt={`${alt}: after`} fill sizes={sizes} draggable={false} className="object-cover grayscale-[0.85] sepia-[0.15] contrast-[1.05]" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before} alt={`${alt}: before`} fill sizes={sizes} draggable={false} className="object-cover grayscale-[0.85] sepia-[0.15] brightness-[0.9]" />
      </div>
      <span className="absolute bottom-4 left-4 text-[12px] uppercase tracking-[0.18em] text-bone drop-shadow">{beforeLabel}</span>
      <span className="absolute bottom-4 right-4 text-[12px] uppercase tracking-[0.18em] text-gold drop-shadow">{afterLabel}</span>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 z-[1] w-px -translate-x-1/2 bg-gold" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold bg-carbon/70 text-[15px] text-gold backdrop-blur-sm">
          ↔
        </span>
      </div>
      <label htmlFor={id} className="sr-only">
        Drag to compare before and after
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        className="sr-only"
      />
    </div>
  );
}
