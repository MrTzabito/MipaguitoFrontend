import type { EstadoPago, Pago } from "./pago";

export type FiltrosPagos = {
  desde?: Date;
  hasta?: Date;
  estado?: EstadoPago;
  busqueda?: string;
  limite?: number;
};

/** Los pagos siempre se acotan al negocio del usuario autenticado (lo resuelve el backend). */
export interface PagosRepositorio {
  listar(filtros: FiltrosPagos): Promise<Pago[]>;
  obtener(id: string): Promise<Pago>;
}
