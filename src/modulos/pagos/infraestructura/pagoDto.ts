import { SIN_NOMBRE, type EstadoPago, type FiltrosPagos, type Pago } from "../dominio";

export type PagoDto = {
  id: string;
  monto: number;
  nombrePagador?: string | null;
  codigoSeguridad?: string;
  fecha: string;
  validacion: { validadoPor?: string; validadoEl?: string; validado_por?: string; validado_el?: string } | null;
  /** Compatibilidad temporal con respuestas anteriores. */
  nombre_pagador?: string | null;
  codigo_seguridad?: string;
};

export type FiltrosPagosDto = {
  desde?: string;
  hasta?: string;
  estado?: EstadoPago;
  q?: string;
  limite?: number;
};

export const aPago = (dto: PagoDto): Pago => ({
  id: dto.id,
  monto: dto.monto,
  pagador: (dto.nombrePagador ?? dto.nombre_pagador)?.trim() || SIN_NOMBRE,
  codigoSeguridad: dto.codigoSeguridad ?? dto.codigo_seguridad ?? "",
  fecha: new Date(dto.fecha),
  validacion: dto.validacion ? {
    validadoPor: dto.validacion.validadoPor ?? dto.validacion.validado_por ?? "",
    validadoEl: new Date(dto.validacion.validadoEl ?? dto.validacion.validado_el ?? dto.fecha),
  } : undefined,
});

export const aFiltrosPagosDto = (f: FiltrosPagos): FiltrosPagosDto => ({
  desde: f.desde?.toISOString(),
  hasta: f.hasta?.toISOString(),
  estado: f.estado,
  q: f.busqueda,
  limite: f.limite,
});
