import { keepPreviousData, useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { entorno } from "@/compartido/configuracion/entorno";
import type { ConsultaPagos } from "../../casos-de-uso/casosDeUsoPagos";
import { casosDeUsoPagos } from "../../dependencias";
import { periodoIncluyeHoy, type Pago } from "../../dominio";

/** Quita campos vacíos para que consultas equivalentes compartan caché. */
function normalizarConsulta({ periodo, estado, busqueda }: ConsultaPagos): ConsultaPagos {
  const termino = busqueda?.trim();
  return { periodo, ...(estado && { estado }), ...(termino && { busqueda: termino }) };
}

export const clavesPagos = {
  todos: ["pagos"] as const,
  lista: (c: ConsultaPagos) => ["pagos", "lista", normalizarConsulta(c)] as const,
  detalle: (id: string) => ["pagos", "detalle", id] as const,
};

export const CONSULTA_HOY: ConsultaPagos = { periodo: "hoy" };

export function usePagos(consulta: ConsultaPagos, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: clavesPagos.lista(consulta),
    queryFn: () => casosDeUsoPagos.consultarPagos(consulta),
    enabled,
    // Los pagos llegan y se validan en cualquier momento: se consultan solos mientras la pantalla está abierta.
    refetchInterval: periodoIncluyeHoy(consulta.periodo) ? entorno.pollingPagosMs : false,
    placeholderData: keepPreviousData,
  });
}

export const usePagosDeHoy = () => usePagos(CONSULTA_HOY);

function buscarEnListas(entradas: [QueryKey, Pago[] | undefined][], id: string) {
  for (const [, pagos] of entradas) {
    if (Array.isArray(pagos)) {
      const pago = pagos.find((p) => p.id === id);
      if (pago) return pago;
    }
  }
  return undefined;
}

export function usePago(id: string) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: clavesPagos.detalle(id),
    queryFn: () => casosDeUsoPagos.obtenerPago(id),
    // Si el pago ya está en alguna lista, se muestra al instante mientras se confirma.
    placeholderData: () => buscarEnListas(qc.getQueriesData<Pago[]>({ queryKey: clavesPagos.todos }), id),
    refetchInterval: entorno.pollingPagosMs,
  });
}
