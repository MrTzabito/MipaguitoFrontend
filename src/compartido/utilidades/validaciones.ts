import { soloDigitos } from "./texto";

/** Reglas de formato peruanas reutilizadas por varios formularios. */
export const esCelularPeruano = (valor: string) => /^9\d{8}$/.test(soloDigitos(valor));

/** 987654321 → "987 654 321" */
export function formatearCelular(valor: string) {
  const d = soloDigitos(valor);
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`.trim();
}

export const esRuc = (valor: string) => /^(10|20)\d{9}$/.test(valor);

export const esCorreo = (valor: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(valor);

export const tieneNombreYApellido = (valor: string) => valor.trim().split(/\s+/).length >= 2;
