import { diasEntre, inicioDelDia, sumarDias } from "@/compartido/utilidades";

export const DIAS_AVISO_VENCIMIENTO = 5;

export type EstadoSuscripcion = "vigente" | "por_vencer" | "vencida" | "sin_plan";
export type EstadoPeriodo = "en_curso" | "programada" | "terminada";

export type PlanDeSuscripcion = { id: string; nombre: string; precio: number; maxTrabajadores: number };

export type Suscripcion = {
  id: string;
  negocioId: string;
  plan: PlanDeSuscripcion;
  inicio: Date;
  fin: Date;
  monto: number;
  registradoPor: string;
};

/** Cualquier cosa con fecha de fin sirve para evaluar la vigencia. */
type ConFin = { fin: Date };

export function estadoDeSuscripcion(s: ConFin | undefined, ahora: Date, diasAviso = DIAS_AVISO_VENCIMIENTO): EstadoSuscripcion {
  if (!s) return "sin_plan";
  const dias = diasEntre(ahora, s.fin);
  if (dias <= 0) return "vencida";
  if (dias <= diasAviso) return "por_vencer";
  return "vigente";
}

export const diasRestantes = (s: ConFin, ahora: Date) => Math.max(0, diasEntre(ahora, s.fin));

export function estadoDelPeriodo(s: Pick<Suscripcion, "inicio" | "fin">, ahora: Date): EstadoPeriodo {
  if (s.fin <= ahora) return "terminada";
  if (s.inicio > ahora) return "programada";
  return "en_curso";
}

export type ResumenSuscripciones = {
  /** Periodo que corre hoy; si no hay, el último registrado. */
  actual?: Suscripcion;
  /** Renovación adelantada que empieza cuando termina la actual. */
  proxima?: Suscripcion;
  /** La que vence más tarde: define si el negocio tiene acceso. */
  ultima?: Suscripcion;
  /** Más reciente primero. */
  historial: Suscripcion[];
};

export function resumirSuscripciones(suscripciones: Suscripcion[], ahora: Date): ResumenSuscripciones {
  const historial = [...suscripciones].sort((a, b) => b.inicio.getTime() - a.inicio.getTime());
  const ultima = [...suscripciones].sort((a, b) => b.fin.getTime() - a.fin.getTime())[0];
  const actual = historial.find((s) => estadoDelPeriodo(s, ahora) === "en_curso") ?? ultima;
  const proxima = actual ? historial.find((s) => s.id !== actual.id && s.inicio >= actual.fin) : undefined;
  return { actual, proxima, ultima, historial };
}

/**
 * Regla de negocio: si se renueva antes de vencer, el nuevo periodo empieza cuando
 * termina el actual (no se pierden días). Si ya venció, empieza hoy.
 */
export function periodoDeRenovacion(ultima: ConFin | undefined, duracionDias: number, ahora: Date) {
  const adelantada = !!ultima && ultima.fin > ahora;
  const inicio = adelantada ? new Date(ultima.fin) : inicioDelDia(ahora);
  return { inicio, fin: sumarDias(inicio, duracionDias), adelantada };
}
