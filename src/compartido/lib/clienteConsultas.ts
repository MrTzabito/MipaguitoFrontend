import { QueryClient } from "@tanstack/react-query";
import { ErrorApi } from "./http";

const NO_REINTENTAR = new Set(["no_autorizado", "prohibido", "no_encontrado", "validacion"]);

export function crearClienteConsultas() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        retry: (intentos, error) => !(error instanceof ErrorApi && NO_REINTENTAR.has(error.codigo)) && intentos < 2,
      },
      mutations: { retry: false },
    },
  });
}
