import type { PlanDeSuscripcion, Suscripcion, SuscripcionDeNegocio } from "../dominio";

export type PlanResumenDto = { id: string; nombre: string; precio: number; maxTrabajadores?: number; max_trabajadores?: number };

export type SuscripcionDto = {
  id: string;
  negocioId?: string;
  plan: PlanResumenDto;
  inicio: string;
  fin: string;
  monto: number;
  registradoPor?: string;
  /** Compatibilidad temporal con respuestas anteriores. */
  negocio_id?: string;
  registrado_por?: string;
};

export type SuscripcionDeNegocioDto = {
  negocio: { id: string | number; nombre: string; titular: { nombre: string } | string; activo: boolean };
  plan: PlanResumenDto | null;
  ultima: { inicio: string; fin: string } | null;
};

export const aPlanDeSuscripcion = (dto: PlanResumenDto): PlanDeSuscripcion => ({
  id: dto.id,
  nombre: dto.nombre,
  precio: dto.precio,
  maxTrabajadores: dto.maxTrabajadores ?? dto.max_trabajadores ?? 0,
});

export const aSuscripcion = (dto: SuscripcionDto): Suscripcion => ({
  id: dto.id,
  negocioId: dto.negocioId ?? dto.negocio_id ?? "",
  plan: aPlanDeSuscripcion(dto.plan),
  inicio: new Date(dto.inicio),
  fin: new Date(dto.fin),
  monto: dto.monto,
  registradoPor: dto.registradoPor ?? dto.registrado_por ?? "",
});

export const aSuscripcionDeNegocio = (dto: SuscripcionDeNegocioDto): SuscripcionDeNegocio => ({
  negocio: {
    id: String(dto.negocio.id),
    nombre: dto.negocio.nombre,
    titular: typeof dto.negocio.titular === "string" ? dto.negocio.titular : dto.negocio.titular.nombre,
    activo: dto.negocio.activo,
  },
  plan: dto.plan ? aPlanDeSuscripcion(dto.plan) : undefined,
  ultima: dto.ultima ? { inicio: new Date(dto.ultima.inicio), fin: new Date(dto.ultima.fin) } : undefined,
});
