import { Link } from "react-router";
import { useNotificacionesSinLeer } from "@/modulos/notificaciones";
import { EncabezadoPagina } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { Tarjeta, Icono, type NombreIcono } from "@/compartido/ui";

/** Menú "Más" del titular en celular: lo que no entra en la barra inferior. */
export function PaginaMas() {
  const sinLeer = useNotificacionesSinLeer();
  const items: { to: string; label: string; icon: NombreIcono; sub: string; count?: number }[] = [
    { to: rutas.titular.suscripcion, label: "Mi suscripción", icon: "card", sub: "Plan, vencimiento y renovación" },
    { to: rutas.notificaciones("titular"), label: "Notificaciones", icon: "bell", sub: "Pagos nuevos y avisos", count: sinLeer },
    { to: rutas.titular.negocio, label: "Mi negocio", icon: "store", sub: "Datos y cuenta vinculada" },
    { to: rutas.perfil("titular"), label: "Perfil y seguridad", icon: "shield", sub: "Contraseña, sesión, tema" },
  ];
  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPagina title="Más" />
      <Tarjeta className="divide-y divide-line overflow-hidden">
        {items.map((i) => (
          <Link key={i.to} to={i.to} className="w-full flex items-center gap-3 p-4 min-h-16 text-left hover:bg-surface-soft/60">
            <span className="grid place-items-center size-10 rounded-full bg-surface-soft text-brand"><Icono name={i.icon} /></span>
            <span className="flex-1 min-w-0"><span className="block font-semibold text-ink">{i.label}</span><span className="block text-sm text-subtle">{i.sub}</span></span>
            {!!i.count && <span className="min-w-6 px-2 rounded-full bg-brand text-brand-ink text-xs font-bold leading-[22px] text-center">{i.count}</span>}
            <Icono name="chevron-right" className="text-subtle" />
          </Link>
        ))}
      </Tarjeta>
    </div>
  );
}
