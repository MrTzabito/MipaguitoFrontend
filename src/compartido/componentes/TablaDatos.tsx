import type React from "react";
import { useState } from "react";
import { cn } from "../lib/cn";
import { Icono } from "../ui";

export type Columna<T> = { key: string; title: string; render: (row: T) => React.ReactNode; align?: "right"; className?: string; mobileHidden?: boolean };

type PropsTablaDatos<T> = {
  columns: Columna<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  pageSize?: number;
  empty?: React.ReactNode;
};

/** Tabla paginada que se convierte en tarjetas bajo 640px. */
export function TablaDatos<T>({ columns, rows, rowKey, onRowClick, pageSize = 8, empty }: PropsTablaDatos<T>) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const p = Math.min(page, pages - 1);
  const slice = rows.slice(p * pageSize, p * pageSize + pageSize);

  if (rows.length === 0) return <div className="bg-surface border border-line rounded-lg overflow-hidden">{empty}</div>;

  return (
    <div className="bg-surface border border-line rounded-lg overflow-hidden">
      <table className="w-full border-collapse text-sm">
        <thead className="max-sm:hidden">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={cn("px-4 py-3 bg-surface-soft border-b border-line label-caps !text-[11px] text-left", c.align === "right" && "text-right", c.className)}>
                {c.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {slice.map((r) => (
            <tr
              key={rowKey(r)}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
              className={cn("border-b border-line last:border-b-0 max-sm:block max-sm:px-4 max-sm:py-3", onRowClick && "cursor-pointer hover:bg-surface-soft/70")}
            >
              {columns.map((c, i) => (
                <td
                  key={c.key}
                  data-label={c.title}
                  className={cn(
                    "px-4 py-3.5 text-ink align-middle",
                    c.align === "right" && "text-right tabular-nums",
                    c.className,
                    "max-sm:flex max-sm:justify-between max-sm:items-center max-sm:gap-3 max-sm:px-0 max-sm:py-1.5 max-sm:text-right",
                    i > 0 && "max-sm:before:content-[attr(data-label)] max-sm:before:text-xs max-sm:before:font-semibold max-sm:before:tracking-[.08em] max-sm:before:uppercase max-sm:before:text-subtle max-sm:before:text-left",
                    i === 0 && "max-sm:text-left max-sm:pb-2",
                    c.mobileHidden && "max-sm:hidden",
                  )}
                >
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-between items-center gap-3 px-4 py-3 border-t border-line text-[13px] text-subtle">
        <span>Mostrando {p * pageSize + 1}–{Math.min(rows.length, (p + 1) * pageSize)} de {rows.length}</span>
        <span className="flex gap-2">
          <BotonPagina label="Página anterior" icon="chevron-left" disabled={p === 0} onClick={() => setPage(p - 1)} />
          <BotonPagina label="Página siguiente" icon="chevron-right" disabled={p >= pages - 1} onClick={() => setPage(p + 1)} />
        </span>
      </div>
    </div>
  );
}

function BotonPagina({ label, icon, disabled, onClick }: { label: string; icon: "chevron-left" | "chevron-right"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className="grid place-items-center size-10 rounded-md border border-line bg-surface text-ink disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      <Icono name={icon} />
    </button>
  );
}
