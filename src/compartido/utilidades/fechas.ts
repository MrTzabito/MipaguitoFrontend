const DIA_MS = 86_400_000;

export function sumarDias(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function inicioDelDia(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function finDelDia(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

export function mismoDia(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

/** Días calendario (redondeados hacia arriba) desde `a` hasta `b`. */
export function diasEntre(a: Date, b: Date) {
  return Math.ceil((b.getTime() - a.getTime()) / DIA_MS);
}

const DIAS_SEMANA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"] as const;
const DIAS_CORTOS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"] as const;

export function nombreDia(d: Date) {
  return DIAS_SEMANA[d.getDay()]!;
}

export function nombreDiaCorto(d: Date) {
  return DIAS_CORTOS[d.getDay()]!;
}
