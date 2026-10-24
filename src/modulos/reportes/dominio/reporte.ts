export type MesesReporte = 3 | 6;

export type Serie = { etiqueta: string; valor: number }[];

export type IndicadoresPlataforma = {
  titularesActivos: number;
  titularesNuevosMes: number;
  titularesNuevos90Dias: number;
  suscripcionesVigentes: number;
  suscripcionesPorVencer: number;
  suscripcionesVencidas: number;
  ingresoPromedioPorTitular: number;
  /** 0–100 */
  tasaRenovacion: number;
};

export type ReportePlataforma = {
  indicadores: IndicadoresPlataforma;
  /** Ingreso por suscripciones de cada mes, del más antiguo al actual. */
  ingresosPorMes: Serie;
  titularesPorPlan: Serie;
  titularesPorRubro: Serie;
  planes: { id: string; nombre: string; precio: number; titulares: number }[];
};

export const totalSerie = (serie: Serie) => serie.reduce((s, p) => s + p.valor, 0);

/** Variación del último mes frente al anterior, en %. */
export function variacionUltimoMes(serie: Serie) {
  const actual = serie[serie.length - 1]?.valor ?? 0;
  const anterior = serie[serie.length - 2]?.valor ?? 0;
  return anterior ? Math.round(((actual - anterior) / anterior) * 100) : 0;
}

export const ingresoMensualDePlan = (plan: { precio: number; titulares: number }) => {
  const precio = Number.isFinite(plan.precio) ? plan.precio : 0;
  const titulares = Number.isFinite(plan.titulares) ? plan.titulares : 0;
  return precio * titulares;
};

export interface ReportesRepositorio {
  obtenerReporte(meses: MesesReporte): Promise<ReportePlataforma>;
}
