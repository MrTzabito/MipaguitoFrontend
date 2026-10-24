import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { planesRepositorio } from "../../dependencias";
import type { DatosPlan } from "../../dominio";

export const clavesPlanes = { todos: ["planes"] as const };

export function usePlanes() {
  return useQuery({ queryKey: clavesPlanes.todos, queryFn: () => planesRepositorio.listar(), staleTime: 5 * 60_000 });
}

export function useGuardarPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, datos }: { id?: string; datos: DatosPlan }) => (id ? planesRepositorio.actualizar(id, datos) : planesRepositorio.crear(datos)),
    onSuccess: () => qc.invalidateQueries({ queryKey: clavesPlanes.todos }),
  });
}

export function useCambiarDisponibilidadPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, activo }: { id: string; activo: boolean }) => planesRepositorio.cambiarDisponibilidad(id, activo),
    onSuccess: () => qc.invalidateQueries({ queryKey: clavesPlanes.todos }),
  });
}
