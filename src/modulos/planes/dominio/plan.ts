import { plural } from "@/compartido/utilidades";

export const DURACION_PLAN_DIAS = 30;
export const LIMITE_TRABAJADORES = { minimo: 1, maximo: 50 } as const;

export type Plan = {
  id: string;
  nombre: string;
  precio: number;
  maxTrabajadores: number;
  duracionDias: number;
  activo: boolean;
  descripcion: string;
  /** Titulares activos que tienen este plan en su suscripción actual. */
  titularesActivos: number;
};

export type DatosPlan = Pick<Plan, "nombre" | "precio" | "maxTrabajadores" | "descripcion">;

export interface PlanesRepositorio {
  listar(): Promise<Plan[]>;
  crear(datos: DatosPlan): Promise<Plan>;
  actualizar(id: string, datos: DatosPlan): Promise<Plan>;
  cambiarDisponibilidad(id: string, activo: boolean): Promise<Plan>;
}

export const planesDisponibles = (planes: Plan[]) => planes.filter((p) => p.activo);

export const describirCupo = (maxTrabajadores: number) => plural(maxTrabajadores, "trabajador", "trabajadores");

export const redondearPrecio = (precio: number) => Math.round(precio * 100) / 100;
