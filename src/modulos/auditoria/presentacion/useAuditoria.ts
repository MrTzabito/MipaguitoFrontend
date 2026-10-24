import { useQuery } from "@tanstack/react-query";
import { auditoriaRepositorio } from "../dependencias";

export function useAuditoria(limite?: number) {
  // Cada acción del admin genera registros nuevos: siempre se consulta al entrar.
  return useQuery({ queryKey: ["auditoria", limite ?? "todo"], queryFn: () => auditoriaRepositorio.listar(limite), staleTime: 0 });
}
