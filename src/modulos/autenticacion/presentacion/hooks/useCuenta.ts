import { useMutation } from "@tanstack/react-query";
import { repositorioAutenticacion } from "../../dependencias";

export function useCambiarContrasena() {
  return useMutation({ mutationFn: ({ actual, nueva }: { actual: string; nueva: string }) => repositorioAutenticacion.cambiarContrasena(actual, nueva) });
}

export function useSolicitarCodigo() {
  return useMutation({ mutationFn: (identificador: string) => repositorioAutenticacion.solicitarCodigoRecuperacion(identificador) });
}

export function useVerificarCodigo() {
  return useMutation({
    mutationFn: ({ identificador, codigo }: { identificador: string; codigo: string }) => repositorioAutenticacion.verificarCodigoRecuperacion(identificador, codigo),
  });
}

export function useRestablecerContrasena() {
  return useMutation({
    mutationFn: ({ token, nueva }: { token: string; nueva: string }) => repositorioAutenticacion.restablecerContrasena(token, nueva),
  });
}
