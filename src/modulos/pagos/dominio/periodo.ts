import { finDelDia, inicioDelDia, sumarDias } from "@/compartido/utilidades";

export type Periodo = "hoy" | "ayer" | "semana" | "todo";

export type Rango = { desde?: Date; hasta?: Date };

export function rangoDePeriodo(periodo: Periodo, ahora: Date): Rango {
  switch (periodo) {
    case "hoy":
      return { desde: inicioDelDia(ahora) };
    case "ayer": {
      const ayer = sumarDias(ahora, -1);
      return { desde: inicioDelDia(ayer), hasta: finDelDia(ayer) };
    }
    case "semana":
      return { desde: inicioDelDia(sumarDias(ahora, -6)) };
    case "todo":
      return {};
  }
}

/** Solo los periodos que incluyen hoy pueden recibir pagos nuevos. */
export const periodoIncluyeHoy = (periodo: Periodo) => periodo !== "ayer";
