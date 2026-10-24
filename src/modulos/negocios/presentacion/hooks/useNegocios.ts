import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { negociosRepositorio } from "../../dependencias";
import type { CambioContrasenaTitular, DatosMiNegocio, DatosNegocio, Dispositivo, NuevoDispositivo, RegistroNegocio } from "../../dominio";

export const clavesNegocios = {
  todos: ["negocios"] as const,
  detalle: (id: string) => ["negocios", "detalle", id] as const,
  mio: ["negocios", "mio"] as const,
  dispositivos: ["dispositivos"] as const,
};

export function useNegocios() {
  return useQuery({ queryKey: clavesNegocios.todos, queryFn: () => negociosRepositorio.listar() });
}

export function useDispositivos() { return useQuery({ queryKey: clavesNegocios.dispositivos, queryFn: () => negociosRepositorio.listarDispositivos() }); }
export function useVincularDispositivo() { const qc = useQueryClient(); return useMutation({ mutationFn: (datos: NuevoDispositivo) => negociosRepositorio.vincularDispositivo(datos), onSuccess: () => qc.invalidateQueries({ queryKey: clavesNegocios.dispositivos }) }); }
export function useDesvincularDispositivo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => negociosRepositorio.desvincularDispositivo(id),
    onSuccess: (_, id) => {
      qc.setQueryData<Dispositivo[]>(clavesNegocios.dispositivos, (actuales) => actuales?.filter((d) => d.id !== id));
      void qc.invalidateQueries({ queryKey: clavesNegocios.dispositivos });
    },
  });
}

export function useNegocio(id: string) {
  return useQuery({ queryKey: clavesNegocios.detalle(id), queryFn: () => negociosRepositorio.obtener(id), enabled: !!id });
}

export function useMiNegocio() {
  return useQuery({ queryKey: clavesNegocios.mio, queryFn: () => negociosRepositorio.obtenerMio() });
}

/** Los cambios de un negocio afectan suscripciones, reportes y auditoría: se refresca todo lo del admin. */
function useInvalidarTodo() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries();
}

export function useRegistrarNegocio() {
  const invalidar = useInvalidarTodo();
  return useMutation({ mutationFn: (datos: RegistroNegocio) => negociosRepositorio.registrar(datos), onSuccess: invalidar });
}

export function useCambiarContrasenaTitular() {
  return useMutation({ mutationFn: (datos: CambioContrasenaTitular) => negociosRepositorio.cambiarContrasenaTitular(datos) });
}

export function useActualizarNegocio() {
  const invalidar = useInvalidarTodo();
  return useMutation({
    mutationFn: ({ id, datos }: { id: string; datos: DatosNegocio }) => negociosRepositorio.actualizar(id, datos),
    onSuccess: invalidar,
  });
}

export function useCambiarEstadoNegocio() {
  const invalidar = useInvalidarTodo();
  return useMutation({
    mutationFn: ({ id, activo }: { id: string; activo: boolean }) => negociosRepositorio.cambiarEstado(id, activo),
    onSuccess: invalidar,
  });
}

export function useActualizarMiNegocio() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: DatosMiNegocio) => negociosRepositorio.actualizarMio(datos),
    onSuccess: (negocio) => {
      qc.setQueryData(clavesNegocios.mio, negocio);
      // El nombre del negocio también aparece en la sesión (encabezados).
      void qc.invalidateQueries({ queryKey: ["sesion"] });
    },
  });
}
