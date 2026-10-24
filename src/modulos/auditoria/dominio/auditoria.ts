import { normalizar } from "@/compartido/utilidades";

export type TipoAccion = "crear" | "editar" | "renovar" | "desactivar" | "activar" | "acceso";

export type RegistroAuditoria = {
  id: string;
  usuario: string;
  accion: string;
  detalle: string;
  fecha: Date;
  tipo: TipoAccion;
};

export type FiltroAuditoria = { tipo: TipoAccion | "todos"; texto: string };

export function filtrarAuditoria(registros: RegistroAuditoria[], { tipo, texto }: FiltroAuditoria) {
  const termino = normalizar(texto.trim());
  return registros.filter(
    (r) => (tipo === "todos" || r.tipo === tipo) && (!termino || normalizar(`${r.usuario} ${r.accion} ${r.detalle}`).includes(termino)),
  );
}

/** El backend registra cada acción del panel administrativo; el frontend solo la consulta. */
export interface AuditoriaRepositorio {
  listar(limite?: number): Promise<RegistroAuditoria[]>;
}
