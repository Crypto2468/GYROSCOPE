"use client";
import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";

/** Two-step inline confirmation (no browser dialogs). */
export function ConfirmButton({
  onConfirm,
  children,
  confirmLabel = "Confirm",
  className,
  danger,
  testid,
}: {
  onConfirm: () => Promise<void> | void;
  children: React.ReactNode;
  confirmLabel?: string;
  className?: string;
  danger?: boolean;
  testid?: string;
}) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  if (!asking)
    return (
      <button type="button" data-testid={testid} onClick={() => setAsking(true)} className={className}>
        {children}
      </button>
    );
  return (
    <span className="inline-flex items-center gap-1">
      <button
        type="button"
        data-testid={testid ? `${testid}-confirm` : undefined}
        disabled={pending}
        onClick={() => start(async () => { await onConfirm(); setAsking(false); })}
        className={cn("px-2.5 py-1.5 text-[12px] font-medium", danger ? "bg-danger text-carbon" : "bg-gold text-carbon")}
      >
        {pending ? "Working…" : confirmLabel}
      </button>
      <button type="button" onClick={() => setAsking(false)} className="px-2 py-1.5 text-[12px] text-ash hover:text-white">
        Cancel
      </button>
    </span>
  );
}
