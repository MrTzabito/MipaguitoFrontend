import { normalizar, soloDigitos } from "@/compartido/utilidades";
import type { Pago } from "./pago";

export type CriterioBusqueda = { texto: string; digitos: string; monto?: string };

/**
 * El titular busca por el código de seguridad,
 * el monto ("12.50", "S/ 12,5") o el nombre.
 */
export function interpretarBusqueda(consulta: string): CriterioBusqueda {
  const texto = consulta.trim();
  const posibleMonto = texto.replace(/^s\/\s*/i, "").replace(",", ".");
  return {
    texto: normalizar(texto),
    digitos: soloDigitos(texto),
    monto: /^\d+(\.\d{0,2})?$/.test(posibleMonto) ? posibleMonto : undefined,
  };
}

export function coincideConBusqueda(pago: Pick<Pago, "codigoSeguridad" | "monto" | "pagador">, consulta: string) {
  const c = interpretarBusqueda(consulta);
  if (!c.texto) return true;
  if (c.digitos && pago.codigoSeguridad.includes(c.digitos)) return true;
  if (c.monto) {
    const monto = pago.monto.toFixed(2);
    if (monto === Number(c.monto).toFixed(2) || monto.startsWith(c.monto)) return true;
  }
  return normalizar(pago.pagador).includes(c.texto);
}
