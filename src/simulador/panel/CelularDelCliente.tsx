import { useEffect, useState } from "react";
import { Icono } from "@/compartido/ui";
import { formatHora, formatSoles, mismoDia } from "@/compartido/utilidades";
import { db, NEGOCIO_DEMO, type PagoBD } from "../baseDeDatos";
import { registrarPagoNuevo } from "../manejadores/pagos";
import { tokenDe } from "../servidor";

/** El negocio de quien tiene la sesión abierta; si es el admin o nadie, el negocio demo. */
function negocioActual() {
  const token = localStorage.getItem("mp.token");
  return db.usuarios.find((u) => tokenDe(u) === token)?.negocioId ?? NEGOCIO_DEMO;
}

const pendientesDeHoy = (negocioId: string) =>
  db.pagos.filter((p) => p.negocioId === negocioId && !p.validacion && mismoDia(p.fecha, new Date()));

/**
 * Herramienta de prueba (solo con VITE_USE_MOCKS=true): hace de celular del cliente.
 * Simula un yapeo y muestra el código de seguridad que el cliente le dictaría al trabajador.
 */
export function CelularDelCliente() {
  const [abierto, setAbierto] = useState(false);
  const [ultimo, setUltimo] = useState<PagoBD | null>(null);
  const [, refrescar] = useState(0);

  // La base simulada cambia fuera de React (validaciones, pagos en vivo): se relee mientras está abierto.
  useEffect(() => {
    if (!abierto) return;
    const id = setInterval(() => refrescar((n) => n + 1), 1500);
    return () => clearInterval(id);
  }, [abierto]);

  const negocioId = negocioActual();
  const negocio = db.negocios.find((n) => n.id === negocioId);
  const pendientes = pendientesDeHoy(negocioId);

  const yapear = () => setUltimo(registrarPagoNuevo(negocioId));

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="fixed z-[55] left-4 bottom-24 lg:bottom-4 flex items-center gap-2 min-h-11 px-4 rounded-full bg-night text-white text-[14px] font-semibold shadow-lg border-2 border-dashed border-white/40"
      >
        <Icono name="smartphone" size={18} /> Simular Yape
      </button>
    );
  }

  return (
    <aside
      aria-label="Celular del cliente (simulador)"
      className="fixed z-[55] left-4 bottom-24 lg:bottom-4 w-[min(320px,calc(100vw-32px))] max-h-[70vh] overflow-y-auto rounded-lg border-2 border-dashed border-line bg-surface shadow-xl p-4 flex flex-col gap-3 text-ink"
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-subtle">Simulador · no existe en producción</p>
          <h2 className="font-display font-bold text-[17px]">Celular del cliente</h2>
        </div>
        <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar simulador" className="p-1.5 rounded-sm text-muted hover:bg-surface-soft">
          <Icono name="x" size={18} />
        </button>
      </header>

      <button type="button" onClick={yapear} className="min-h-12 rounded-md bg-[#742284] text-white font-bold text-[15px] hover:opacity-90">
        Yapear a {negocio?.nombre ?? "este negocio"}
      </button>

      {ultimo && (
        <div className="rounded-md bg-[#742284] text-white p-4 flex flex-col gap-1 anim-fade" role="status">
          <span className="text-[13px] opacity-80">¡Yapeaste! · {formatHora(ultimo.fecha)}</span>
          <span className="font-display font-extrabold text-[28px] leading-8">{formatSoles(ultimo.monto)}</span>
          <span className="text-[13px] opacity-80">Cliente: {ultimo.nombre}</span>
          <span className="mt-2 text-[12px] uppercase tracking-wide opacity-80">Código de seguridad</span>
          <span className="font-display font-extrabold text-[36px] leading-9 tracking-[.25em]">{ultimo.codigoSeguridad}</span>
          <span className="text-[12px] opacity-80 mt-1">Díctale este código al trabajador para que valide el pago.</span>
        </div>
      )}

      <section className="flex flex-col gap-1.5">
        <h3 className="text-[13px] font-semibold text-muted">Pagos de hoy sin validar ({pendientes.length})</h3>
        {pendientes.length === 0 ? (
          <p className="text-[13px] text-subtle">No hay. Toca “Yapear” para crear uno.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {pendientes.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 py-1.5 text-[13px]">
                <span className="font-display font-bold text-[16px] tracking-[.15em]">{p.codigoSeguridad}</span>
                <span className="truncate text-muted flex-1">{p.nombre ?? "Sin nombre"} · {formatHora(p.fecha)}</span>
                <span className="font-semibold">{formatSoles(p.monto)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}
