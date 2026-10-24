export type TipoNotificacion = "pago_nuevo" | "suscripcion" | "acceso";

export type Notificacion = {
  id: string;
  tipo: TipoNotificacion;
  titulo: string;
  texto: string;
  fecha: Date;
  leida: boolean;
  pagoId?: string;
};

export type PestanaNotificaciones = "todas" | "pagos" | "avisos";

export const esDePago = (n: Pick<Notificacion, "tipo">) => n.tipo === "pago_nuevo";

export function filtrarPorPestana(notificaciones: Notificacion[], pestana: PestanaNotificaciones) {
  if (pestana === "todas") return notificaciones;
  return notificaciones.filter((n) => (pestana === "pagos" ? esDePago(n) : !esDePago(n)));
}

export const contarSinLeer = (notificaciones: Notificacion[]) => notificaciones.filter((n) => !n.leida).length;

/** Solo el titular recibe notificaciones: el trabajador no debe enterarse de las ventas. */
export interface NotificacionesRepositorio {
  listar(): Promise<Notificacion[]>;
  marcarLeida(id: string): Promise<void>;
  marcarTodasLeidas(): Promise<void>;
}
