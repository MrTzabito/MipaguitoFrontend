import { useCopiar } from "../hooks/useCopiar";
import { SOPORTE } from "../constantes/soporte";
import { soloDigitos } from "../utilidades/texto";
import { formatRelativo } from "../utilidades/formato";
import { Icono } from "../ui";

/** Indicador "En vivo" de listas que se actualizan solas. */
export function IndicadorEnVivo({ at, now }: { at: Date; now: Date }) {
  const s = Math.max(1, Math.round((now.getTime() - at.getTime()) / 1000));
  return (
    <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-accent-text" title="La lista se actualiza sola">
      <span className="live-dot" aria-hidden="true" />
      {s < 30 ? "En vivo" : `Actualizado ${formatRelativo(at, now)}`}
    </span>
  );
}

/** Datos de contacto del equipo de soporte. */
export function ContactoSoporte({ conCorreo }: { conCorreo?: boolean }) {
  const [copiado, copiar] = useCopiar();
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2 px-4 py-3 rounded-md bg-surface-soft">
        <Icono name="phone" size={18} className="text-brand" />
        <span className="font-semibold text-ink select-all">WhatsApp {SOPORTE.whatsapp}</span>
        <button type="button" className="ml-1 text-sm font-semibold text-accent-text cursor-pointer min-h-8 px-2" onClick={() => void copiar(soloDigitos(SOPORTE.whatsapp))}>
          {copiado ? "Copiado" : "Copiar"}
        </button>
      </div>
      {conCorreo && <span className="text-sm text-muted">o escribe a {SOPORTE.correo}</span>}
    </div>
  );
}
