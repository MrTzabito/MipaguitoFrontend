import type React from "react";
import { nombreCortoPagador } from "@/modulos/pagos";
import type { Animo } from "@/recursos";
import { Monedita } from "@/compartido/componentes";
import { cn } from "@/compartido/lib/cn";
import { Boton, Tarjeta } from "@/compartido/ui";
import { formatHora, formatSoles } from "@/compartido/utilidades";
import type { PagoAValidar, ResultadoValidacion, Validacion } from "../../dominio";

type Props = {
  resultado: ResultadoValidacion;
  onElegir: (pago: PagoAValidar) => void;
  eligiendo: boolean;
  onOtro: () => void;
};

/** Respuesta del sistema al código que escribió el trabajador. */
export function PanelResultado({ resultado, onElegir, eligiendo, onOtro }: Props) {
  if (resultado.tipo === "varios") {
    return (
      <Tarjeta className="p-5 flex flex-col gap-3" aria-live="polite">
        <h2 className="font-display font-bold text-xl text-ink">Hay {resultado.candidatos.length} pagos con ese código</h2>
        <p className="text-[15px] text-muted">Elige el que muestra el Yape de tu cliente (mismo monto, nombre y hora).</p>
        <div className="flex flex-col gap-2">
          {resultado.candidatos.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={eligiendo}
              onClick={() => onElegir(p)}
              className="flex items-center justify-between gap-3 p-4 rounded-md border-2 border-line bg-surface text-left cursor-pointer hover:border-brand disabled:opacity-60"
            >
              <span className="font-display font-bold text-[22px] text-ink">{formatSoles(p.monto)}</span>
              <span className="text-right text-sm text-subtle">{nombreCortoPagador(p)}<br />{formatHora(p.fecha)}</span>
            </button>
          ))}
        </div>
        <Boton variant="ghost" onClick={onOtro}>Cancelar</Boton>
      </Tarjeta>
    );
  }

  if (resultado.tipo === "no_encontrado") {
    return (
      <Respuesta animo="noCuadra" titulo="No encontramos ese pago" texto="Ningún pago de hoy tiene ese código. Pide al cliente que revise su Yape. No entregues todavía." onOtro={onOtro} />
    );
  }

  const { validacion } = resultado;
  if (resultado.tipo === "ya_validado") {
    return (
      <Respuesta
        animo="noCuadra"
        titulo="Este pago ya fue validado"
        texto={`${validacion.propia ? "Lo validaste tú" : `Lo validó ${validacion.validadoPor}`} a las ${formatHora(validacion.validadoEl)}. No entregues de nuevo.`}
        onOtro={onOtro}
      >
        <DatosPago validacion={validacion} />
      </Respuesta>
    );
  }

  return (
    <Respuesta animo="validado" titulo="¡Pago validado! Puedes entregar" texto="Compara monto, nombre y hora con la pantalla del cliente." onOtro={onOtro} exito>
      <DatosPago validacion={validacion} />
    </Respuesta>
  );
}

function Respuesta({ animo, titulo, texto, onOtro, exito, children }: { animo: Animo; titulo: string; texto: string; onOtro: () => void; exito?: boolean; children?: React.ReactNode }) {
  return (
    <Tarjeta className={cn("flex flex-col items-center text-center gap-3 px-5 pt-7 pb-5", exito ? "border-success" : "border-danger")} aria-live="polite">
      <Monedita animo={animo} className="size-24" />
      <h2 className="font-display font-bold text-2xl leading-[30px] text-ink">{titulo}</h2>
      <p className="text-[15px] leading-relaxed text-muted max-w-[32ch]">{texto}</p>
      {children}
      <Boton variant={exito ? "accent" : "outline"} size="lg" block onClick={onOtro} data-autofocus>Validar otro pago</Boton>
    </Tarjeta>
  );
}

function DatosPago({ validacion }: { validacion: Validacion }) {
  return (
    <dl className="w-full bg-surface-soft rounded-lg px-4 py-1 text-left divide-y divide-line">
      <Fila k="Monto" v={<span className="font-display font-extrabold text-2xl text-brand">{formatSoles(validacion.monto)}</span>} />
      <Fila k="Cliente" v={validacion.pagador} />
      <Fila k="Hora del pago" v={formatHora(validacion.fecha)} />
    </dl>
  );
}

function Fila({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 min-h-12 py-2.5">
      <dt className="text-[15px] text-subtle">{k}</dt>
      <dd className="text-[15px] font-semibold text-ink text-right">{v}</dd>
    </div>
  );
}
