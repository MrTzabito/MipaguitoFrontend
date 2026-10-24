import { formatFecha, mismoDia, nombreDia, nombreDiaCorto, sumarDias } from "@/compartido/utilidades";
import { estadoDePago, type Pago } from "./pago";

export type ResumenPagos = {
  total: number;
  cantidad: number;
  /** Pagos que todavía ningún trabajador validó (producto aún no entregado). */
  pendientes: number;
  validados: number;
  ticketPromedio: number;
};

export function resumirPagos(pagos: Pago[]): ResumenPagos {
  const total = pagos.reduce((s, p) => s + p.monto, 0);
  const validados = pagos.filter((p) => estadoDePago(p) === "validado").length;
  return {
    total,
    cantidad: pagos.length,
    validados,
    pendientes: pagos.length - validados,
    ticketPromedio: pagos.length ? total / pagos.length : 0,
  };
}

export const pagosDelDia = (pagos: Pago[], dia: Date) => pagos.filter((p) => mismoDia(p.fecha, dia));

export type GrupoDePagos = { clave: string; etiqueta: string; pagos: Pago[] };

/** Agrupa una lista ordenada por fecha en "Hoy", "Ayer", "lunes 20/10/2026"… */
export function agruparPorDia(pagos: Pago[], ahora: Date): GrupoDePagos[] {
  const ayer = sumarDias(ahora, -1);
  const etiqueta = (d: Date) => (mismoDia(d, ahora) ? "Hoy" : mismoDia(d, ayer) ? "Ayer" : `${nombreDia(d)} ${formatFecha(d)}`);
  const grupos: GrupoDePagos[] = [];
  for (const p of pagos) {
    const clave = p.fecha.toDateString();
    const ultimo = grupos[grupos.length - 1];
    if (ultimo?.clave === clave) ultimo.pagos.push(p);
    else grupos.push({ clave, etiqueta: etiqueta(p.fecha), pagos: [p] });
  }
  return grupos;
}

export type Punto = { etiqueta: string; valor: number };

const etiquetaHora = (h: number) => (h < 12 ? `${h}a` : h === 12 ? "12p" : `${h - 12}p`);
const redondear = (n: number) => Math.round(n * 100) / 100;

/** Total recibido por hora de atención (7 a. m. a 9 p. m. por defecto). */
export function totalesPorHora(pagos: Pago[], desdeHora = 7, hastaHora = 21): Punto[] {
  const puntos: Punto[] = [];
  for (let h = desdeHora; h <= hastaHora; h++) {
    const valor = pagos.filter((p) => p.fecha.getHours() === h).reduce((s, p) => s + p.monto, 0);
    puntos.push({ etiqueta: etiquetaHora(h), valor: redondear(valor) });
  }
  return puntos;
}

/** Total recibido en los últimos `dias` días, terminando hoy. */
export function totalesPorDia(pagos: Pago[], ahora: Date, dias = 7): Punto[] {
  return Array.from({ length: dias }, (_, i) => {
    const d = sumarDias(ahora, i - (dias - 1));
    return { etiqueta: i === dias - 1 ? "hoy" : nombreDiaCorto(d), valor: Math.round(resumirPagos(pagosDelDia(pagos, d)).total) };
  });
}

export function variacionPorcentual(actual: number, anterior: number) {
  return anterior ? Math.round(((actual - anterior) / anterior) * 100) : 0;
}
