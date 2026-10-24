import type React from "react";
import { Monedita } from "@/compartido/componentes";
import { Icono } from "@/compartido/ui";
import { formatFecha, formatHora, formatSoles } from "@/compartido/utilidades";
import { estadoDePago, type Pago } from "../../dominio";
import { InsigniaEstadoPago } from "./InsigniaEstadoPago";

/** Ficha del pago para el titular: los datos registrados y quién lo validó. */
export function FichaPago({ pago }: { pago: Pago }) {
  return (
    <div className="flex flex-col items-center text-center gap-4 bg-surface rounded-lg border border-line px-5 sm:px-6 pt-8 pb-6">
      <Monedita animo="validado" className="size-28" />
      <h1 className="font-display font-bold text-2xl leading-[30px] tracking-[-0.01em] text-ink">¡Tu paguito llegó!</h1>
      <div className="font-display font-extrabold text-[40px] leading-[44px] tracking-[-0.02em] text-brand">{formatSoles(pago.monto)}</div>
      <p className="flex items-center gap-2 text-[15px] text-muted">
        <Icono name={pago.validacion ? "check" : "clock"} size={18} className={pago.validacion ? "text-success" : "text-warning"} />
        {pago.validacion
          ? `Lo validó ${pago.validacion.validadoPor} a las ${formatHora(pago.validacion.validadoEl)}`
          : "Ningún trabajador lo validó todavía"}
      </p>
      <dl className="w-full bg-surface-soft rounded-lg px-4 py-1 text-left divide-y divide-line">
        <Fila k="Cliente" v={pago.pagador} />
        <Fila k="Fecha" v={formatFecha(pago.fecha)} />
        <Fila k="Hora" v={formatHora(pago.fecha)} />
        <Fila k="Código de seguridad" v={pago.codigoSeguridad} />
        <Fila k="Estado" v={<InsigniaEstadoPago estado={estadoDePago(pago)} />} />
      </dl>
    </div>
  );
}

function Fila({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 min-h-12 py-2.5">
      <dt className="text-[15px] text-subtle">{k}</dt>
      <dd className="text-[15px] font-semibold text-ink text-right min-w-0 break-words">{v}</dd>
    </div>
  );
}
