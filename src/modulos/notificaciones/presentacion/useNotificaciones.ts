import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificacionesRepositorio } from "../dependencias";
import { contarSinLeer, type Notificacion } from "../dominio/notificacion";

const CLAVE = ["notificaciones"] as const;
const POLLING_MS = 30_000;

export function useNotificaciones() {
  return useQuery({ queryKey: CLAVE, queryFn: () => notificacionesRepositorio.listar(), refetchInterval: POLLING_MS });
}

export function useNotificacionesSinLeer() {
  const { data } = useNotificaciones();
  return data ? contarSinLeer(data) : 0;
}

/** Marca como leída al instante y confirma con el servidor. */
function useMarcado<T>(mutationFn: (arg: T) => Promise<void>, aplicar: (lista: Notificacion[], arg: T) => Notificacion[]) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onMutate: async (arg) => {
      await qc.cancelQueries({ queryKey: CLAVE });
      const previo = qc.getQueryData<Notificacion[]>(CLAVE);
      if (previo) qc.setQueryData(CLAVE, aplicar(previo, arg));
      return { previo };
    },
    onError: (_e, _arg, contexto) => contexto?.previo && qc.setQueryData(CLAVE, contexto.previo),
    onSettled: () => qc.invalidateQueries({ queryKey: CLAVE }),
  });
}

export const useMarcarLeida = () =>
  useMarcado((id: string) => notificacionesRepositorio.marcarLeida(id), (lista, id) => lista.map((n) => (n.id === id ? { ...n, leida: true } : n)));

export const useMarcarTodasLeidas = () =>
  useMarcado(() => notificacionesRepositorio.marcarTodasLeidas(), (lista) => lista.map((n) => ({ ...n, leida: true })));
