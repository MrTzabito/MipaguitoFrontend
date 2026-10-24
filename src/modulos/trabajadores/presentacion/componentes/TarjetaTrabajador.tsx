import { Avatar } from "@/compartido/componentes";
import { cn } from "@/compartido/lib/cn";
import { Interruptor } from "@/compartido/ui";
import { formatRelativo } from "@/compartido/utilidades";
import type { Trabajador } from "../../dominio";

type Props = { trabajador: Trabajador; ahora: Date; onCambiarEstado: (activo: boolean) => void; onEditar: () => void; ocupado?: boolean };

export function TarjetaTrabajador({ trabajador: t, ahora, onCambiarEstado, onEditar, ocupado }: Props) {
  const acceso = t.ultimoAcceso ? `Activo · ${formatRelativo(t.ultimoAcceso, ahora)}` : "Activo · aún no entra";
  return (
    <div className="flex items-center gap-3 p-4 bg-surface border border-line rounded-lg">
      <button type="button" onClick={onEditar} className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer rounded-md" aria-label={`Editar a ${t.nombre}`}>
        <Avatar name={t.nombre} muted={!t.activo} />
        <div className="min-w-0">
          <div className={cn("font-semibold text-base leading-[22px] truncate", t.activo ? "text-ink" : "text-muted")}>{t.nombre}</div>
          <div className="text-sm text-subtle truncate">{t.telefono} · {t.activo ? acceso : "Inactivo"}</div>
        </div>
      </button>
      <Interruptor checked={t.activo} onChange={onCambiarEstado} disabled={ocupado} label={`${t.nombre} activo`} />
    </div>
  );
}
