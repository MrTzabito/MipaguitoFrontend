import { mismoDia } from "./fechas";

const soles = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const entero = new Intl.NumberFormat("en-US");

const pad = (n: number) => String(n).padStart(2, "0");

/** S/ 1,240.00 — formato del manual de marca */
export function formatSoles(n: number) {
  return `S/ ${soles.format(n)}`;
}

/** S/ 1,240 — para ejes de gráficos */
export function formatSolesEntero(n: number) {
  return `S/ ${entero.format(Math.round(n))}`;
}

/** 22/10/2026 */
export function formatFecha(d: Date) {
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** 10:42 a. m. */
export function formatHora(d: Date) {
  const h = d.getHours();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad(d.getMinutes())} ${h < 12 ? "a. m." : "p. m."}`;
}

/** Hora si es hoy; si no, fecha y hora. */
export function formatFechaCorta(d: Date, ahora: Date) {
  return mismoDia(d, ahora) ? formatHora(d) : `${formatFecha(d)} · ${formatHora(d)}`;
}

export function formatRelativo(d: Date, ahora = new Date()) {
  const s = Math.max(0, Math.round((ahora.getTime() - d.getTime()) / 1000));
  if (s < 60) return `hace ${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  return formatFecha(d);
}

/** plural(3, "pago") → "3 pagos"; plural(1, "trabajador", "trabajadores") → "1 trabajador" */
export function plural(n: number, singular: string, pluralForma = `${singular}s`) {
  return `${n} ${n === 1 ? singular : pluralForma}`;
}
