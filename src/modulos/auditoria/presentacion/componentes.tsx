import { EstadoVacio } from "@/compartido/componentes";
import { cn } from "@/compartido/lib/cn";
import { Tarjeta, Icono, Esqueleto, type NombreIcono } from "@/compartido/ui";
import { formatFecha, formatHora, formatRelativo } from "@/compartido/utilidades";
import type { RegistroAuditoria, TipoAccion } from "../dominio/auditoria";
import { useAuditoria } from "./useAuditoria";

const ICONO: Record<TipoAccion, { icon: NombreIcono; cls: string }> = {
  crear: { icon: "plus", cls: "bg-surface-soft text-brand" },
  editar: { icon: "pencil", cls: "bg-surface-soft text-ink-2" },
  renovar: { icon: "refresh", cls: "bg-success-bg text-success" },
  desactivar: { icon: "ban", cls: "bg-danger-bg text-danger" },
  activar: { icon: "power", cls: "bg-success-bg text-success" },
  acceso: { icon: "key", cls: "bg-surface-soft text-ink-2" },
};

export function IconoAccion({ tipo }: { tipo: TipoAccion }) {
  const a = ICONO[tipo];
  return <span className={cn("grid place-items-center size-9 rounded-full shrink-0", a.cls)}><Icono name={a.icon} size={16} /></span>;
}

export function ItemAuditoria({ registro: r, ahora, compacto }: { registro: RegistroAuditoria; ahora: Date; compacto?: boolean }) {
  return (
    <div className="flex items-start gap-3 p-4">
      <IconoAccion tipo={r.tipo} />
      <div className="flex-1 min-w-0">
        {compacto ? (
          <>
            <div className="text-[15px] text-ink"><b className="font-semibold">{r.usuario}</b> · {r.accion.toLowerCase()}</div>
            <div className="text-sm text-muted truncate">{r.detalle}</div>
          </>
        ) : (
          <>
            <div className="text-[15px] text-ink"><b className="font-semibold">{r.accion}</b></div>
            <div className="text-sm text-muted">{r.detalle}</div>
            <div className="text-xs text-subtle mt-0.5">{r.usuario} · {formatFecha(r.fecha)} · {formatHora(r.fecha)}</div>
          </>
        )}
      </div>
      <span className={cn("text-xs text-subtle whitespace-nowrap", !compacto && "max-sm:hidden")}>{formatRelativo(r.fecha, ahora)}</span>
    </div>
  );
}

/** Últimas acciones del panel, para el dashboard. */
export function ActividadReciente({ ahora, limite = 5 }: { ahora: Date; limite?: number }) {
  const auditoria = useAuditoria(limite);
  if (auditoria.isPending) return <Esqueleto className="h-[280px] !rounded-lg" />;
  const registros = auditoria.data ?? [];
  return (
    <Tarjeta className="divide-y divide-line overflow-hidden">
      {registros.length === 0 ? (
        <EstadoVacio icon="history" title="Sin actividad" text="Aquí verás lo que hace el equipo en el panel." />
      ) : (
        registros.map((r) => <ItemAuditoria key={r.id} registro={r} ahora={ahora} compacto />)
      )}
    </Tarjeta>
  );
}
