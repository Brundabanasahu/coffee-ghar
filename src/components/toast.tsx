"use client";
import { CheckCircle2, X } from "lucide-react";
import Link from "next/link";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

type Toast = { id: number; message: string; href?: string; action?: string };
const Ctx = createContext<(t: Omit<Toast, "id">) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const n = useRef(0);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback(
    (t: Omit<Toast, "id">) => {
      const id = ++n.current;
      setToasts((x) => [...x.slice(-2), { ...t, id }]);
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss],
  );
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6 md:items-end md:px-6" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast-in pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 pr-2 shadow-xl">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-ok" aria-hidden />
            <p className="text-sm">{t.message}</p>
            {t.href && <Link href={t.href} className="shrink-0 rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-accentink">{t.action ?? "View"}</Link>}
            <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-surface2">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
