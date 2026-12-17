"use client";

/**
 * Small pop-up messages ("Draft saved.", "Published.") in the admin.
 */
import { createContext, useCallback, useContext, useState } from "react";
import { cn } from "@/lib/cn";

type Toast = { id: number; text: string; tone: "ok" | "error" };
const Ctx = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div aria-live="polite" className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-5 right-5 z-50 flex flex-col items-end gap-2 sm:left-auto">
        {toasts.map((t) => (
          <p key={t.id} data-testid="toast" className={cn("max-w-sm border px-4 py-3 text-[14px] shadow-xl", t.tone === "ok" ? "border-volt/40 bg-carbon text-white" : "border-danger bg-carbon text-danger-soft")}>
            {t.text}
          </p>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
