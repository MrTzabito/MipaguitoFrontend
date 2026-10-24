import type React from "react";
import { Link, useLocation } from "react-router";
import { Avatar, Isotipo, Logo } from "@/compartido/componentes";
import { cn } from "@/compartido/lib/cn";
import { Icono, Modal, type NombreIcono } from "@/compartido/ui";
import { estaActivo, type ItemNavegacion } from "./itemNavegacion";

type PropsBarraLateral = {
  items: ItemNavegacion[];
  extra?: ItemNavegacion[];
  titulo: string;
  usuario: { nombre: string; rol: string };
  compacta?: boolean;
  alNavegar?: () => void;
  /** Los contadores del admin son alertas (rojo); los del titular, novedades. */
  contadorAlerta?: boolean;
};

export function BarraLateral({ items, extra, titulo, usuario, compacta, alNavegar, contadorAlerta }: PropsBarraLateral) {
  const { pathname } = useLocation();
  const renderItem = (it: ItemNavegacion) => {
    const activo = estaActivo(it, pathname);
    return (
      <Link
        key={it.to}
        to={it.to}
        onClick={alNavegar}
        aria-current={activo ? "page" : undefined}
        title={compacta ? it.label : undefined}
        className={cn(
          "flex items-center gap-3 min-h-11 px-3 rounded-[12px] text-[15px] transition-colors",
          activo ? "bg-brand text-brand-ink font-semibold" : "text-ink-2 hover:bg-surface-soft font-medium",
          compacta && "justify-center px-0",
        )}
      >
        <Icono name={it.icon} />
        {!compacta && <span className="flex-1">{it.label}</span>}
        {!compacta && !!it.count && (
          <span className={cn("min-w-6 px-2 rounded-full text-xs font-bold leading-[22px] text-center", contadorAlerta ? "bg-danger-bg text-danger" : activo ? "bg-brand-ink text-brand" : "bg-brand text-brand-ink")}>
            {it.count}
          </span>
        )}
      </Link>
    );
  };

  return (
    <aside className={cn("flex flex-col gap-6 h-full bg-surface border-r border-line py-6", compacta ? "w-[76px] px-3" : "w-64 px-4")}>
      {compacta ? <Isotipo className="size-10 mx-auto" /> : <Logo className="h-[34px] ml-2 self-start" />}
      <nav className="flex flex-col gap-0.5" aria-label="Principal">
        {!compacta && <span className="label-caps px-3 pb-1.5">{titulo}</span>}
        {items.map(renderItem)}
      </nav>
      {extra && (
        <nav className="flex flex-col gap-0.5" aria-label="Cuenta">
          {!compacta && <span className="label-caps px-3 pb-1.5">Cuenta</span>}
          {extra.map(renderItem)}
        </nav>
      )}
      {!compacta && (
        <div className="mt-auto flex items-center gap-3 p-3 rounded-md bg-surface-soft">
          <Avatar name={usuario.nombre} />
          <div className="min-w-0">
            <div className="font-semibold text-sm text-ink truncate">{usuario.nombre}</div>
            <div className="text-xs text-subtle truncate">{usuario.rol}</div>
          </div>
        </div>
      )}
    </aside>
  );
}

export function MenuLateral({ open, onClose, ...sidebar }: PropsBarraLateral & { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} side="left" className="max-w-[300px]">
      <div className="h-full"><BarraLateral {...sidebar} alNavegar={onClose} /></div>
    </Modal>
  );
}

export function NavegacionInferior({ items }: { items: ItemNavegacion[] }) {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Principal"
      className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-line"
      style={{ paddingBottom: "calc(8px + env(safe-area-inset-bottom, 0px))", paddingLeft: "max(12px, env(safe-area-inset-left, 0px))", paddingRight: "max(12px, env(safe-area-inset-right, 0px))", paddingTop: 8 }}
    >
      <div className="mx-auto max-w-[520px] flex justify-around gap-2">
        {items.map((it) => {
          const activo = estaActivo(it, pathname);
          return (
            <Link
              key={it.to}
              to={it.to}
              aria-current={activo ? "page" : undefined}
              className={cn("flex-1 flex flex-col items-center gap-0.5 min-h-14 py-1.5 rounded-md text-xs font-semibold", activo ? "text-brand" : "text-subtle")}
            >
              <span className={cn("grid place-items-center w-14 h-[30px] rounded-full transition-colors", activo && "bg-surface-soft")}>
                <Icono name={it.icon} size={22} />
              </span>
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function EncabezadoMovil({ left, right }: { left?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <header className="flex items-center gap-3 py-4">
      {left}
      <Logo className="h-8" />
      <div className="ml-auto flex items-center gap-2 min-w-0">{right}</div>
    </header>
  );
}

const CLS_ICONO = "relative inline-grid place-items-center size-11 rounded-md border border-line bg-surface text-ink hover:bg-surface-soft";

export function BotonNotificaciones({ sinLeer, to }: { sinLeer: number; to: string }) {
  const label = sinLeer ? `Notificaciones, ${sinLeer} sin leer` : "Notificaciones";
  return (
    <Link to={to} aria-label={label} title={label} className={CLS_ICONO}>
      <Icono name="bell" />
      {sinLeer > 0 && <span className="absolute top-[9px] right-[10px] size-[9px] rounded-full bg-brand border-2 border-surface" />}
    </Link>
  );
}

export function EnlaceIcono({ to, icon, label }: { to: string; icon: NombreIcono; label: string }) {
  return (
    <Link to={to} aria-label={label} title={label} className={CLS_ICONO}>
      <Icono name={icon} />
    </Link>
  );
}

export function BotonPerfil({ nombre, to }: { nombre: string; to: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 min-h-11 pl-1.5 pr-3 rounded-md border border-line bg-surface cursor-pointer hover:bg-surface-soft">
      <Avatar name={nombre} className="size-8 text-xs border-0" />
      <span className="text-sm font-semibold text-ink">{nombre.split(" ")[0]}</span>
    </Link>
  );
}
