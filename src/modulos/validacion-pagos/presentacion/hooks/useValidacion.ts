import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { casosDeUsoValidacion } from "../../dependencias";

const CLAVE_HOY = ["validaciones", "hoy"] as const;

export function useValidarPago() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ codigo, pagoId }: { codigo: string; pagoId?: string }) =>
      pagoId ? casosDeUsoValidacion.elegirPago(codigo, pagoId) : casosDeUsoValidacion.validarCodigo(codigo),
    onSuccess: (r) => r.tipo === "validado" && qc.invalidateQueries({ queryKey: CLAVE_HOY }),
  });
}

export function useMisValidacionesDeHoy() {
  return useQuery({ queryKey: CLAVE_HOY, queryFn: () => casosDeUsoValidacion.misValidacionesDeHoy() });
}

export function useConfirmarValidacion() {
  return useMutation({ mutationFn: (pagoId: string) => casosDeUsoValidacion.confirmarValidacion(pagoId) });
}

export function useConfirmarCierreDeCaja() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => casosDeUsoValidacion.confirmarCierreDeCaja(),
    onSuccess: ({ validaciones }) => qc.setQueryData(CLAVE_HOY, validaciones),
  });
}
