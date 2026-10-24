import { useMemo } from "react";
import { nombreCortoPagador } from "@/modulos/pagos";
import { EncabezadoPagina, EstadoError, EstadoVacio, TarjetaDato, EsqueletoDato } from "@/compartido/componentes";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, Tarjeta, useAviso } from "@/compartido/ui";
import { formatHora, formatSoles, plural } from "@/compartido/utilidades";
import { cierreDeCaja, type Validacion } from "../../dominio";
import { useConfirmarCierreDeCaja, useConfirmarValidacion, useMisValidacionesDeHoy } from "../hooks/useValidacion";

/** Historial del día del trabajador: lo que cobró y validó, para cuadrar al cerrar caja. */
export function PaginaMisValidaciones() {
  const aviso = useAviso();
  const validaciones = useMisValidacionesDeHoy();
  const cierre = useConfirmarCierreDeCaja();
  const resumen = useMemo(() => cierreDeCaja(validaciones.data ?? []), [validaciones.data]);

  const confirmarTodo = () =>
    cierre.mutate(undefined, {
      onSuccess: (r) => aviso({ title: "Caja confirmada con el sistema", meta: `${plural(r.cantidad, "pago")} · ${formatSoles(r.total)}`, tag: { label: "OK", tone: "ok" } }),
      onError: (e) => aviso({ title: "No pudimos confirmar", meta: mensajeDeError(e) }),
    });

  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPagina title="Mis validaciones de hoy" subtitle="Lo que validaste tú, para cuadrar tu caja" />
      {validaciones.isError ? (
        <EstadoError error={validaciones.error} onRetry={() => void validaciones.refetch()} />
      ) : validaciones.isPending ? (
        <EsqueletoDato />
      ) : validaciones.data.length === 0 ? (
        <Tarjeta><EstadoVacio animo="hola" title="Aún no validas pagos hoy" text="Cada pago que valides aparece aquí para que cuadres tu caja al final del día." /></Tarjeta>
      ) : (
        <>
          <TarjetaDato brand label="Cobrado por ti hoy" value={formatSoles(resumen.total)} foot={plural(resumen.cantidad, "pago validado", "pagos validados")} />
          <Boton variant="outline" block icon="refresh" cargando={cierre.isPending} onClick={confirmarTodo}>Confirmar cierre de caja con el sistema</Boton>
          <div className="bg-surface border border-line rounded-lg shadow-card overflow-hidden divide-y divide-line">
            {validaciones.data.map((v) => <ItemValidacion key={v.id} validacion={v} />)}
          </div>
        </>
      )}
    </div>
  );
}

function ItemValidacion({ validacion: v }: { validacion: Validacion }) {
  const aviso = useAviso();
  const confirmar = useConfirmarValidacion();
  const alConfirmar = () =>
    confirmar.mutate(v.id, {
      onSuccess: (c) => aviso({ title: "Pago confirmado", meta: `${formatSoles(c.monto)} · validado por ti a las ${formatHora(c.validadoEl)}`, tag: { label: "OK", tone: "ok" } }),
      onError: (e) => aviso({ title: "No pudimos confirmar este pago", meta: mensajeDeError(e) }),
    });

  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <div className="flex-1 min-w-0">
        <div className="font-display font-bold text-[22px] leading-7 text-ink">{formatSoles(v.monto)}</div>
        <div className="text-sm text-subtle truncate">{nombreCortoPagador(v)} · pagó {formatHora(v.fecha)} · validado {formatHora(v.validadoEl)}</div>
      </div>
      <Boton variant="soft" size="sm" icon="check" cargando={confirmar.isPending} onClick={alConfirmar}>Confirmar</Boton>
    </div>
  );
}
