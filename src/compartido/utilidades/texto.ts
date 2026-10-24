/** Quita tildes y pasa a minúsculas para comparar textos. */
export function normalizar(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function iniciales(nombre: string) {
  return nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function primerNombre(nombre: string) {
  return nombre.split(" ")[0] ?? nombre;
}

export function soloDigitos(s: string) {
  return s.replace(/\D/g, "");
}
