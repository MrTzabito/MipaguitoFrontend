import type { PlanDeSuscripcion, Suscripcion } from "./suscripcion";

/** Fila del panel de suscripciones del administrador: un negocio con su último periodo. */
export type SuscripcionDeNegocio = {
  negocio: { id: string; nombre: string; titular: string; activo: boolean };
  plan?: PlanDeSuscripcion;
  ultima?: Pick<Suscripcion, "inicio" | "fin">;
};

export type SolicitudRenovacion = { negocioId: string; planId: string };

export interface SuscripcionesRepositorio {
  /** Suscripciones del negocio del usuario autenticado (titular). */
  listarMias(): Promise<Suscripcion[]>;
  listarPorNegocio(negocioId: string): Promise<Suscripcion[]>;
  listarPorNegocios(): Promise<SuscripcionDeNegocio[]>;
  renovar(solicitud: SolicitudRenovacion): Promise<Suscripcion>;
}
