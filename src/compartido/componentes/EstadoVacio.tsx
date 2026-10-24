import type React from "react";
import type { Animo } from "@/recursos";
import { cn } from "../lib/cn";
import { mensajeDeError } from "../lib/http";
import { Boton, Tarjeta, Icono, type NombreIcono } from "../ui";
import { Monedita } from "./Marca";

type PropsEstadoVacio = { animo?: Animo; icon?: NombreIcono; title: string; text: string; action?: React.ReactNode; className?: string };

export function EstadoVacio({ animo, icon, title, text, action, className }: PropsEstadoVacio) {
  return (
    <div className={cn("flex flex-col items-center text-center gap-3 px-6 py-10", className)}>
      {animo ? (
        <Monedita animo={animo} />
      ) : icon ? (
        <span className="grid place-items-center size-24 rounded-full bg-surface border border-line text-ink-2"><Icono name={icon} size={40} /></span>
      ) : null}
      <h2 className="mt-2 font-display font-bold text-xl leading-[26px] text-ink">{title}</h2>
      <p className="text-[15px] leading-relaxed text-muted max-w-[34ch]">{text}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/** Estado de error de una consulta, con opción de reintentar. */
export function EstadoError({ error, onRetry, className }: { error: unknown; onRetry?: () => void; className?: string }) {
  return (
    <Tarjeta className={className}>
      <EstadoVacio
        icon="alert"
        title="No pudimos cargar esto"
        text={mensajeDeError(error)}
        action={onRetry && <Boton variant="outline" size="sm" icon="refresh" onClick={onRetry}>Reintentar</Boton>}
      />
    </Tarjeta>
  );
}
