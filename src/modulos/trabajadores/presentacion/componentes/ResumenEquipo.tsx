import { Link } from "react-router";
import { Avatar } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { cn } from "@/compartido/lib/cn";
import { Insignia, variantesBoton, Tarjeta, Esqueleto } from "@/compartido/ui";
import { trabajadoresActivos } from "../../dominio";
import { useEquipo } from "../hooks/useEquipo";

/** Tarjeta "Tu equipo" del inicio del titular. */
export function ResumenEquipo() {
  const equipo = useEquipo();
  return (
    <Tarjeta className="p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-lg text-ink">Tu equipo</h2>
        {equipo.data && <Insignia tone="off" dot={false}>{trabajadoresActivos(equipo.data)} de {equipo.data.cupo.maximo}</Insignia>}
      </div>
      {equipo.isPending ? (
        <Esqueleto className="h-24" />
      ) : equipo.isError ? (
        <p className="text-sm text-muted">No pudimos cargar tu equipo.</p>
      ) : equipo.data.trabajadores.length === 0 ? (
        <p className="text-sm text-muted">Aún no agregas trabajadores.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {equipo.data.trabajadores.map((t) => (
            <li key={t.id} className="flex items-center gap-3">
              <Avatar name={t.nombre} muted={!t.activo} className="size-10 text-sm" />
              <div className="flex-1 min-w-0">
                <div className={cn("text-[15px] font-semibold truncate", t.activo ? "text-ink" : "text-muted")}>{t.nombre}</div>
                <div className="text-xs text-subtle">{t.activo ? "Activo" : "Inactivo"}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link to={rutas.titular.trabajadores} className={variantesBoton({ variant: "soft", size: "sm" })}>Gestionar trabajadores</Link>
    </Tarjeta>
  );
}
