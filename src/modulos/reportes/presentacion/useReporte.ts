import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { reportesRepositorio } from "../dependencias";
import type { MesesReporte } from "../dominio/reporte";

export function useReporte(meses: MesesReporte) {
  return useQuery({ queryKey: ["reportes", meses], queryFn: () => reportesRepositorio.obtenerReporte(meses), placeholderData: keepPreviousData });
}
