import React from "react";
import { Chip, Icono, type Opcion } from "../ui";

type PropsBarraBusqueda = { value: string; onChange: (v: string) => void; placeholder?: string; autoFocus?: boolean; id?: string; label?: string };

export const BarraBusqueda = React.forwardRef<HTMLInputElement, PropsBarraBusqueda>(function BarraBusqueda(
  { value, onChange, placeholder = "Código, monto o nombre", autoFocus, id = "buscar", label = "Buscar pago" },
  ref,
) {
  const numerico = /^[\d.,\s]+$/.test(value);
  return (
    <div className="relative flex items-center">
      <label htmlFor={id} className="sr-only">{label}</label>
      <Icono name="search" size={22} className="absolute left-4 text-subtle pointer-events-none" />
      <input
        ref={ref}
        id={id}
        type="search"
        inputMode={numerico && value ? "decimal" : "search"}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full min-h-14 pl-[50px] pr-12 rounded-md border-2 border-line bg-surface text-ink text-[17px] font-medium placeholder:text-subtle focus:border-brand focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Borrar búsqueda" className="absolute right-1.5 grid place-items-center size-11 rounded-[12px] text-subtle hover:bg-surface-soft cursor-pointer">
          <Icono name="x" />
        </button>
      )}
    </div>
  );
});

export function FiltrosChip<T extends string>({ value, onChange, options, label = "Filtros" }: { value: T; onChange: (v: T) => void; options: Opcion<T>[]; label?: string }) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar p-0.5 -mx-0.5" role="group" aria-label={label}>
      {options.map((o) => (
        <Chip key={o.value} pressed={value === o.value} onClick={() => onChange(o.value)}>{o.label}</Chip>
      ))}
    </div>
  );
}
