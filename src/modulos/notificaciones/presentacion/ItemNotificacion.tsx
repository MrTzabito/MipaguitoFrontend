import { cn } from "@/compartido/lib/cn";
import { Icono, type NombreIcono } from "@/compartido/ui";
import { formatRelativo } from "@/compartido/utilidades";
import type { Notificacion, TipoNotificacion } from "../dominio/notificacion";

const ESTILO: Record<TipoNotificacion, { icon: NombreIcono; cls: string }> = {
  pago_nuevo: { icon: "check", cls: "bg-success-bg text-success" },
  suscripcion: { icon: "calendar", cls: "bg-warning-bg text-warning" },
  acceso: { icon: "smartphone", cls: "bg-surface-soft text-brand" },
};

export function ItemNotificacion({ notificacion: n, ahora, onOpen }: { notificacion: Notificacion; ahora: Date; onOpen: () => void }) {
  const estilo = ESTILO[n.tipo];
  return (
    <button type="button" onClick={onOpen} className="w-full flex gap-3 p-4 bg-surface text-left items-start cursor-pointer hover:bg-surface-soft/60">
      <span className={cn("grid place-items-center shrink-0 size-10 rounded-full", estilo.cls)}>
        <Icono name={estilo.icon} size={18} />
      </span>
      <span className="flex-1 min-w-0">
        <span className={cn("block text-[15px] leading-5 text-ink", n.leida ? "font-medium" : "font-semibold")}>{n.titulo}</span>
        <span className="block text-sm leading-5 text-muted">{n.texto}</span>
        <span className="block text-xs text-subtle mt-0.5">{formatRelativo(n.fecha, ahora)}</span>
      </span>
      {!n.leida && <span className="shrink-0 size-2.5 mt-1.5 rounded-full bg-brand" aria-label="Sin leer" />}
    </button>
  );
}
