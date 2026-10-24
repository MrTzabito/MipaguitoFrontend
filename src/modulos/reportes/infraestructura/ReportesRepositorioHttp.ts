import type { AxiosInstance } from "axios";
import type { MesesReporte, ReportePlataforma, ReportesRepositorio, Serie } from "../dominio/reporte";

type PuntoDto = { etiqueta: string; valor: number };
type ReporteDto = {
  indicadores: {
    titulares_activos?: number;
    titulares_nuevos_mes?: number;
    titulares_nuevos_90_dias?: number;
    suscripciones_vigentes?: number;
    suscripciones_por_vencer?: number;
    suscripciones_vencidas?: number;
    ingreso_promedio_por_titular?: number;
    tasa_renovacion?: number;
    titularesActivos?: number;
    titularesNuevosMes?: number;
    titularesNuevos90Dias?: number;
    suscripcionesVigentes?: number;
    suscripcionesPorVencer?: number;
    suscripcionesVencidas?: number;
    ingresoPromedioPorTitular?: number;
    tasaRenovacion?: number;
  };
  ingresosPorMes?: PuntoDto[];
  titularesPorPlan?: PuntoDto[];
  titularesPorRubro?: PuntoDto[];
  planes: { id: string; nombre: string; precio: number; titulares?: number; titularesActivos?: number; titulares_activos?: number }[];
  /** Compatibilidad temporal con respuestas anteriores. */
  ingresos_por_mes?: PuntoDto[];
  titulares_por_plan?: PuntoDto[];
  titulares_por_rubro?: PuntoDto[];
};

const aSerie = (puntos: PuntoDto[]): Serie => puntos.map((p) => ({ etiqueta: p.etiqueta, valor: p.valor }));
const numeroSeguro = (valor: number | undefined) => typeof valor === "number" && Number.isFinite(valor) ? valor : 0;

export class ReportesRepositorioHttp implements ReportesRepositorio {
  constructor(private readonly http: AxiosInstance) {}

  async obtenerReporte(meses: MesesReporte): Promise<ReportePlataforma> {
    const { data } = await this.http.get<ReporteDto>("/reportes/plataforma", { params: { meses } });
    const i = data.indicadores;
    return {
      indicadores: {
        titularesActivos: numeroSeguro(i.titularesActivos ?? i.titulares_activos),
        titularesNuevosMes: numeroSeguro(i.titularesNuevosMes ?? i.titulares_nuevos_mes),
        titularesNuevos90Dias: numeroSeguro(i.titularesNuevos90Dias ?? i.titulares_nuevos_90_dias),
        suscripcionesVigentes: numeroSeguro(i.suscripcionesVigentes ?? i.suscripciones_vigentes),
        suscripcionesPorVencer: numeroSeguro(i.suscripcionesPorVencer ?? i.suscripciones_por_vencer),
        suscripcionesVencidas: numeroSeguro(i.suscripcionesVencidas ?? i.suscripciones_vencidas),
        ingresoPromedioPorTitular: numeroSeguro(i.ingresoPromedioPorTitular ?? i.ingreso_promedio_por_titular),
        tasaRenovacion: numeroSeguro(i.tasaRenovacion ?? i.tasa_renovacion),
      },
      ingresosPorMes: aSerie(data.ingresosPorMes ?? data.ingresos_por_mes ?? []),
      titularesPorPlan: aSerie(data.titularesPorPlan ?? data.titulares_por_plan ?? []),
      titularesPorRubro: aSerie(data.titularesPorRubro ?? data.titulares_por_rubro ?? []),
      planes: data.planes.map((plan) => ({
        id: plan.id,
        nombre: plan.nombre,
        precio: numeroSeguro(plan.precio),
        titulares: numeroSeguro(plan.titulares ?? plan.titularesActivos ?? plan.titulares_activos),
      })),
    };
  }
}
