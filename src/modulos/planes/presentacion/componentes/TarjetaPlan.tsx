import { cn } from "@/compartido/lib/cn";
import { Insignia, Boton, Tarjeta, Icono, Interruptor } from "@/compartido/ui";
import { formatSoles, plural } from "@/compartido/utilidades";
import { describirCupo, type Plan } from "../../dominio";

type Props = { plan: Plan; onEditar: () => void; onCambiarDisponibilidad: (activo: boolean) => void; cambiando?: boolean };

export function TarjetaPlan({ plan, onEditar, onCambiarDisponibilidad, cambiando }: Props) {
  return (
    <Tarjeta className={cn("p-5 flex flex-col gap-4", !plan.activo && "opacity-75")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-ink">{plan.nombre}</h2>
          <p className="text-sm text-muted">{plan.descripcion}</p>
        </div>
        <Interruptor checked={plan.activo} disabled={cambiando} label={`Plan ${plan.nombre} disponible`} onChange={onCambiarDisponibilidad} />
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-display font-extrabold text-[32px] leading-9 text-brand">{formatSoles(plan.precio)}</span>
        <span className="text-sm text-muted">/ {plan.duracionDias} días</span>
      </div>
      <ul className="flex flex-col gap-2 text-[15px] text-ink-2">
        <li className="flex gap-2.5"><Icono name="users" size={18} className="text-brand mt-0.5" />Hasta {describirCupo(plan.maxTrabajadores)}</li>
        <li className="flex gap-2.5">
          <Icono name="store" size={18} className="text-brand mt-0.5" />
          {plural(plan.titularesActivos, "titular activo", "titulares activos")} con este plan
        </li>
      </ul>
      <div className="mt-auto flex items-center justify-between">
        {plan.activo ? <Insignia tone="ok">Disponible</Insignia> : <Insignia tone="off">Oculto</Insignia>}
        <Boton variant="soft" size="sm" icon="pencil" onClick={onEditar}>Editar</Boton>
      </div>
    </Tarjeta>
  );
}
