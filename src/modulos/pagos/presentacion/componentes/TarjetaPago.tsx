import { cn } from "@/compartido/lib/cn";
import { Esqueleto } from "@/compartido/ui";
import { formatFechaCorta, formatSoles } from "@/compartido/utilidades";
import { estadoDePago, nombreCortoPagador, type Pago } from "../../dominio";
import { CodigoSeguridad } from "./CodigoSeguridad";
import { InsigniaEstadoPago } from "./InsigniaEstadoPago";

type PropsTarjetaPago = {
  pago: Pago;
  ahora: Date;
  onOpen?: () => void;
  nuevo?: boolean;
  /** Sin borde ni sombra, para usarse dentro de una lista. */
  plano?: boolean;
  mostrarCodigo?: boolean;
};

export function TarjetaPago({ pago, ahora, onOpen, nuevo, plano, mostrarCodigo = true }: PropsTarjetaPago) {
  return (
    <div
      role={onOpen ? "button" : undefined}
      tabIndex={onOpen ? 0 : undefined}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (onOpen && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onOpen();
        }
      }}
      className={cn(
        "flex items-center gap-3 px-4 py-3.5 bg-surface text-left transition-colors",
        onOpen && "cursor-pointer hover:bg-surface-soft/60",
        !plano && "border border-line rounded-lg shadow-card",
        nuevo && "anim-slide ring-2 ring-accent ring-inset",
      )}
    >
      <div className="flex-1 min-w-0">
        <div className="font-display font-bold text-[22px] leading-7 tracking-[-0.01em] text-ink">{formatSoles(pago.monto)}</div>
        <div className="text-sm leading-5 text-subtle truncate">{nombreCortoPagador(pago)} · {formatFechaCorta(pago.fecha, ahora)}</div>
        {mostrarCodigo && <CodigoSeguridad codigo={pago.codigoSeguridad} className="mt-1.5" />}
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0">
        <InsigniaEstadoPago estado={estadoDePago(pago)} />
        {nuevo && <span className="text-xs font-semibold text-accent-text">Nuevo</span>}
      </div>
    </div>
  );
}

type PropsListaPagos = { pagos: Pago[]; ahora: Date; onOpen: (p: Pago) => void; nuevos?: ReadonlySet<string>; mostrarCodigo?: boolean };

export function ListaPagos({ pagos, ahora, onOpen, nuevos, mostrarCodigo }: PropsListaPagos) {
  return (
    <div className="bg-surface border border-line rounded-lg shadow-card overflow-hidden divide-y divide-line">
      {pagos.map((p) => (
        <TarjetaPago key={p.id} pago={p} plano ahora={ahora} nuevo={nuevos?.has(p.id)} onOpen={() => onOpen(p)} mostrarCodigo={mostrarCodigo} />
      ))}
    </div>
  );
}

export function EsqueletoListaPagos({ filas = 4 }: { filas?: number }) {
  return (
    <div aria-busy="true" aria-label="Cargando pagos" className="bg-surface border border-line rounded-lg overflow-hidden divide-y divide-line">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-4">
          <div className="flex-1 flex flex-col gap-2">
            <Esqueleto className="h-[22px]" style={{ width: 80 + ((i * 23) % 40) }} />
            <Esqueleto className="h-3.5" style={{ width: 120 + ((i * 31) % 50) }} />
          </div>
          <Esqueleto className="h-7 w-[84px] !rounded-full" />
        </div>
      ))}
    </div>
  );
}
