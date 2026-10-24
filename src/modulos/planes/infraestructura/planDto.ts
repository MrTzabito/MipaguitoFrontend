import type { DatosPlan, Plan } from "../dominio";

export type PlanDto = {
  id: string;
  nombre: string;
  precio: number;
  maxTrabajadores?: number;
  duracionDias?: number;
  activo: boolean;
  descripcion: string;
  titularesActivos?: number;
  /** Compatibilidad temporal con respuestas anteriores. */
  max_trabajadores?: number;
  duracion_dias?: number;
  titulares_activos?: number;
};

export type DatosPlanDto = Pick<PlanDto, "nombre" | "precio" | "maxTrabajadores" | "descripcion">;

export const aPlan = (dto: PlanDto): Plan => ({
  id: dto.id,
  nombre: dto.nombre,
  precio: dto.precio,
  maxTrabajadores: dto.maxTrabajadores ?? dto.max_trabajadores ?? 0,
  duracionDias: dto.duracionDias ?? dto.duracion_dias ?? 0,
  activo: dto.activo,
  descripcion: dto.descripcion,
  titularesActivos: dto.titularesActivos ?? dto.titulares_activos ?? 0,
});

export const aDatosPlanDto = (d: DatosPlan): DatosPlanDto => ({
  nombre: d.nombre,
  precio: d.precio,
  maxTrabajadores: d.maxTrabajadores,
  descripcion: d.descripcion,
});
