import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { casosDeUsoTrabajadores } from "../../dependencias";
import type { CambioContrasenaTrabajador, DatosTrabajador, Equipo, NuevoTrabajador, Trabajador } from "../../dominio";

export const clavesEquipo = { equipo: ["trabajadores"] as const };

export function useEquipo() {
  return useQuery({ queryKey: clavesEquipo.equipo, queryFn: () => casosDeUsoTrabajadores.obtenerEquipo() });
}

function useInvalidarEquipo() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: clavesEquipo.equipo });
}

export function useAgregarTrabajador() {
  const invalidar = useInvalidarEquipo();
  return useMutation({
    mutationFn: ({ equipo, datos }: { equipo: Equipo; datos: NuevoTrabajador }) => casosDeUsoTrabajadores.agregar(equipo, datos),
    onSuccess: invalidar,
  });
}

export function useActualizarTrabajador() {
  const invalidar = useInvalidarEquipo();
  return useMutation({
    mutationFn: ({ id, datos }: { id: string; datos: DatosTrabajador }) => casosDeUsoTrabajadores.actualizar(id, datos),
    onSuccess: invalidar,
  });
}

export function useCambiarContrasenaTrabajador() {
  return useMutation({ mutationFn: (datos: CambioContrasenaTrabajador) => casosDeUsoTrabajadores.cambiarContrasena(datos) });
}

export function useCambiarEstadoTrabajador() {
  const invalidar = useInvalidarEquipo();
  return useMutation({
    mutationFn: ({ equipo, trabajador, activo }: { equipo: Equipo; trabajador: Trabajador; activo: boolean }) =>
      casosDeUsoTrabajadores.cambiarEstado(equipo, trabajador, activo),
    onSuccess: invalidar,
  });
}
