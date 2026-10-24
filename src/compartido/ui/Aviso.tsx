import React, { createContext, useCallback, useContext, useState } from "react";
import { cn } from "../lib/cn";
import { Icono } from "./Icono";

export type DatosAviso = {
  title: string;
  meta?: string;
  tag?: { label: string; tone: "ok" | "no" | "wait" };
  /** URL de una ilustración (ej. Monedita). */
  icon?: string;
};
type ItemAviso = DatosAviso & { id: number };

const ContextoAviso = createContext<(t: DatosAviso) => void>(() => {});

export const useAviso = () => useContext(ContextoAviso);

const TAG_CLS = { ok: "bg-accent text-accent-ink", no: "bg-[#f28b82] text-night", wait: "bg-[#f5c860] text-night" } as const;

export function ProveedorAvisos({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ItemAviso[]>([]);
  const mostrar = useCallback((t: DatosAviso) => {
    const id = Date.now() + Math.random();
    setItems((xs) => [...xs.slice(-2), { ...t, id }]);
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 4200);
  }, []);

  return (
    <ContextoAviso.Provider value={mostrar}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="fixed z-[60] left-0 right-0 top-0 flex flex-col items-center gap-2 pointer-events-none"
        style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 12px)", paddingLeft: "max(12px, env(safe-area-inset-left, 0px))", paddingRight: "max(12px, env(safe-area-inset-right, 0px))" }}
      >
        {items.map((t) => (
          <div key={t.id} className="pointer-events-auto anim-slide w-full max-w-[420px] flex items-center gap-3 px-4 py-3.5 rounded-lg bg-night text-white shadow-raised">
            {t.icon ? (
              <img src={t.icon} alt="" className="size-11 shrink-0" />
            ) : (
              <span className="grid place-items-center size-9 rounded-full bg-accent text-accent-ink shrink-0"><Icono name="check" size={18} /></span>
            )}
            <div className="flex-1 min-w-0">
              <div className="font-display font-bold text-base leading-5">{t.title}</div>
              {t.meta && <div className="text-[13px] text-[#b3c2de] truncate">{t.meta}</div>}
            </div>
            {t.tag && <span className={cn("text-xs font-bold px-2.5 py-1.5 rounded-full", TAG_CLS[t.tag.tone])}>{t.tag.label}</span>}
          </div>
        ))}
      </div>
    </ContextoAviso.Provider>
  );
}
