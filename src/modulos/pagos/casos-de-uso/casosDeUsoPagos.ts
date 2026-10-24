import { rangoDePeriodo, type EstadoPago, type Pago, type PagosRepositorio, type Periodo } from "../dominio";

export type ConsultaPagos = { periodo: Periodo; estado?: EstadoPago; busqueda?: string };

export function crearCasosDeUsoPagos(repositorio: PagosRepositorio) {
  return {
    /** Traduce el periodo elegido en pantalla a un rango de fechas concreto. */
    consultarPagos({ periodo, estado, busqueda }: ConsultaPagos, ahora = new Date()): Promise<Pago[]> {
      const termino = busqueda?.trim();
      return repositorio.listar({ ...rangoDePeriodo(periodo, ahora), estado, busqueda: termino || undefined });
    },

    obtenerPago(id: string): Promise<Pago> {
      return repositorio.obtener(id);
    },
  };
}

export type CasosDeUsoPagos = ReturnType<typeof crearCasosDeUsoPagos>;
