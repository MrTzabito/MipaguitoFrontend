import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAhora } from "@/compartido/hooks";
import { suscripcionesRepositorio } from "../../dependencias";
import { resumirSuscripciones, type SolicitudRenovacion } from "../../dominio";

export const clavesSuscripciones = {
  todas: ["suscripciones"] as const,
  mias: ["suscripciones", "mias"] as const,
  deNegocio: (id: string) => ["suscripciones", "negocio", id] as const,
  porNegocio: ["suscripciones", "por-negocio"] as const,
};

/** Suscripción del titular autenticado, ya resumida (actual, próxima, historial). */
export function useMiSuscripcion() {
  const ahora = useAhora(60_000);
  const query = useQuery({ queryKey: clavesSuscripciones.mias, queryFn: () => suscripcionesRepositorio.listarMias() });
  const resumen = useMemo(() => (query.data ? resumirSuscripciones(query.data, ahora) : undefined), [query.data, ahora]);
  return { ...query, resumen, ahora };
}

export function useSuscripcionesDeNegocio(negocioId: string) {
  const ahora = useAhora(60_000);
  const query = useQuery({ queryKey: clavesSuscripciones.deNegocio(negocioId), queryFn: () => suscripcionesRepositorio.listarPorNegocio(negocioId) });
  const resumen = useMemo(() => (query.data ? resumirSuscripciones(query.data, ahora) : undefined), [query.data, ahora]);
  return { ...query, resumen, ahora };
}

export function useSuscripcionesPorNegocio() {
  return useQuery({ queryKey: clavesSuscripciones.porNegocio, queryFn: () => suscripcionesRepositorio.listarPorNegocios() });
}

export function useRenovarSuscripcion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (solicitud: SolicitudRenovacion) => suscripcionesRepositorio.renovar(solicitud),
    // La renovación cambia vencimientos que también muestran titulares y reportes.
    onSuccess: () => qc.invalidateQueries(),
  });
}
