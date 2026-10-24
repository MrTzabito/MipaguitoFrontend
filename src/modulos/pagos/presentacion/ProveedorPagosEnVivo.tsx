import { hashKey, useQueryClient } from "@tanstack/react-query";
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MONEDITA } from "@/recursos";
import { useAviso } from "@/compartido/ui";
import { formatSoles } from "@/compartido/utilidades";
import { nombreCortoPagador, type Pago } from "../dominio";
import { clavesPagos, CONSULTA_HOY, usePagosDeHoy } from "./hooks/usePagos";

const DURACION_RESALTADO_MS = 6000;

type PagosEnVivo = { nuevos: ReadonlySet<string>; actualizadoEl: Date | null };

const Ctx = createContext<PagosEnVivo>({ nuevos: new Set(), actualizadoEl: null });

export const usePagosEnVivo = () => useContext(Ctx);

/**
 * Solo para el titular: mantiene la consulta de pagos de hoy activa en toda la sesión,
 * avisa con un toast cuando entra un pago y resalta los recién llegados.
 */
export function ProveedorPagosEnVivo({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const toast = useAviso();
  const hoy = usePagosDeHoy();
  const vistos = useRef<Set<string> | null>(null);
  const [nuevos, setNuevos] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    const clave = hashKey(clavesPagos.lista(CONSULTA_HOY));
    const anunciar = (p: Pago) =>
      toast({ title: "¡Tu paguito llegó!", meta: `${formatSoles(p.monto)} · de ${nombreCortoPagador(p)}`, icon: MONEDITA.validado });

    return qc.getQueryCache().subscribe((evento) => {
      if (evento.type !== "updated" || evento.action.type !== "success" || evento.query.queryHash !== clave) return;
      const pagos = evento.query.state.data as Pago[] | undefined;
      if (!pagos) return;
      if (!vistos.current) {
        vistos.current = new Set(pagos.map((p) => p.id));
        return;
      }
      const recien = pagos.filter((p) => !vistos.current!.has(p.id));
      if (recien.length === 0) return;
      recien.forEach((p) => vistos.current!.add(p.id));
      recien.slice(0, 2).forEach(anunciar);
      const ids = recien.map((p) => p.id);
      setNuevos((s) => new Set([...s, ...ids]));
      setTimeout(() => setNuevos((s) => new Set([...s].filter((id) => !ids.includes(id)))), DURACION_RESALTADO_MS);
    });
  }, [qc, toast]);

  const actualizadoMs = hoy.dataUpdatedAt;
  const value = useMemo(() => ({ nuevos, actualizadoEl: actualizadoMs ? new Date(actualizadoMs) : null }), [nuevos, actualizadoMs]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
