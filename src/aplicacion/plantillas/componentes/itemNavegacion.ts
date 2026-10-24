import { matchPath } from "react-router";
import type { NombreIcono } from "@/compartido/ui";

export type ItemNavegacion = {
  to: string;
  label: string;
  icon: NombreIcono;
  count?: number;
  /** Solo activo en la ruta exacta (para el inicio de cada área). */
  exacta?: boolean;
  /** Otras rutas en las que este ítem se muestra activo (ej. "Más" en el celular). */
  tambienEn?: string[];
};

export function estaActivo(item: ItemNavegacion, pathname: string) {
  if (matchPath({ path: item.to, end: !!item.exacta }, pathname)) return true;
  return (item.tambienEn ?? []).some((ruta) => matchPath({ path: ruta, end: false }, pathname));
}
