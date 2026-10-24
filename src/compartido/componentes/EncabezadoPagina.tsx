import type React from "react";
import { Icono } from "../ui";

type PropsEncabezadoPagina = { title: string; subtitle?: React.ReactNode; actions?: React.ReactNode; onBack?: () => void };

export function EncabezadoPagina({ title, subtitle, actions, onBack }: PropsEncabezadoPagina) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        {onBack && (
          <button type="button" onClick={onBack} aria-label="Volver" className="grid place-items-center size-11 -ml-2 rounded-md text-ink hover:bg-surface cursor-pointer">
            <Icono name="arrow-left" size={22} />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="font-display font-bold text-[26px] leading-8 lg:text-[30px] lg:leading-9 tracking-[-0.02em] text-ink">{title}</h1>
          {subtitle && <div className="text-[15px] text-muted mt-0.5">{subtitle}</div>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function TituloSeccion({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="label-caps">{children}</h2>
      {right}
    </div>
  );
}

/** Tarjeta con título para agrupar contenido de una página. */
export function Panel({ title, subtitle, right, children, className }: { title: string; subtitle?: string; right?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-ink">{title}</h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}
