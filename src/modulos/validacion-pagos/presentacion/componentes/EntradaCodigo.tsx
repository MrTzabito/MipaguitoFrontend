import React from "react";
import { soloDigitos } from "@/compartido/utilidades";
import { LONGITUD_CODIGO_SEGURIDAD } from "../../dominio";

type Props = { value: string; onChange: (codigo: string) => void; disabled?: boolean };

/** Campo grande para el código de seguridad: teclado numérico y fácil de leer en celular. */
export const EntradaCodigo = React.forwardRef<HTMLInputElement, Props>(function EntradaCodigo({ value, onChange, disabled }, ref) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="codigo-seguridad" className="text-sm font-semibold text-ink-2">Código de seguridad del cliente</label>
      <input
        ref={ref}
        id="codigo-seguridad"
        inputMode="numeric"
        autoComplete="off"
        autoFocus
        maxLength={LONGITUD_CODIGO_SEGURIDAD}
        placeholder="•••"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(soloDigitos(e.target.value).slice(0, LONGITUD_CODIGO_SEGURIDAD))}
        className="w-full min-h-20 rounded-lg border-2 border-line bg-surface text-ink text-center font-display font-extrabold text-[44px] tracking-[.5em] pl-[.5em] placeholder:text-line focus:border-brand focus:outline-none disabled:opacity-60"
      />
    </div>
  );
});
