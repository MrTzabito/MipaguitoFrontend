import { normalizar } from "@/compartido/utilidades";

export const LONGITUD_MINIMA_CLAVE_TEMPORAL = 6;

export type Trabajador = {
  id: string;
  nombre: string;
  telefono: string;
  usuario: string;
  activo: boolean;
  ultimoAcceso?: Date;
};

/** Trabajadores del negocio y el cupo que permite su plan actual. */
export type Equipo = {
  trabajadores: Trabajador[];
  cupo: { maximo: number; plan: string };
};

export type DatosTrabajador = Pick<Trabajador, "nombre" | "telefono" | "usuario">;
export type NuevoTrabajador = DatosTrabajador & { claveTemporal: string };
export type CambioContrasenaTrabajador = { id: string; contrasena: string };

export interface TrabajadoresRepositorio {
  obtenerEquipo(): Promise<Equipo>;
  agregar(datos: NuevoTrabajador): Promise<Trabajador>;
  cambiarContrasena(datos: CambioContrasenaTrabajador): Promise<void>;
  actualizar(id: string, datos: DatosTrabajador): Promise<Trabajador>;
  cambiarEstado(id: string, activo: boolean): Promise<Trabajador>;
}

export class LimiteDeTrabajadoresAlcanzado extends Error {
  constructor(readonly cupo: Equipo["cupo"]) {
    super(`El plan ${cupo.plan} permite ${cupo.maximo} trabajadores activos.`);
    this.name = "LimiteDeTrabajadoresAlcanzado";
  }
}

export const trabajadoresActivos = (equipo: Equipo) => equipo.trabajadores.filter((t) => t.activo).length;

export const cupoLleno = (equipo: Equipo) => trabajadoresActivos(equipo) >= equipo.cupo.maximo;

export const esUsuarioValido = (usuario: string) => /^[a-z0-9._]{4,}$/.test(usuario);

/** "Kevin Huamán Ríos" → "kevin.huaman" */
export function sugerirUsuario(nombre: string) {
  const partes = normalizar(nombre).replace(/[^a-z\s]/g, "").split(/\s+/).filter(Boolean);
  return partes.length >= 2 ? `${partes[0]}.${partes[1]}` : (partes[0] ?? "");
}
