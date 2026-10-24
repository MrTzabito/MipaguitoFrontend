import type { AxiosInstance } from "axios";
import { SIN_NOMBRE } from "@/modulos/pagos/dominio";
import type { PagoAValidar, ResultadoValidacion, Validacion, ValidacionesRepositorio } from "../dominio";

type PagoAValidarDto = { pagoId?: string; monto: number; nombrePagador?: string | null; fecha: string; pago_id?: string; nombre_pagador?: string | null };
type ValidacionDto = PagoAValidarDto & { validadoPor?: string; validadoEl?: string; propia: boolean; validado_por?: string; validado_el?: string };
type ResultadoDto =
  | { resultado: "validado" | "ya_validado"; validacion: ValidacionDto }
  | { resultado: "varios"; candidatos: PagoAValidarDto[] }
  | { resultado: "no_encontrado" };

const aPagoAValidar = (dto: PagoAValidarDto): PagoAValidar => ({
  id: dto.pagoId ?? dto.pago_id ?? "",
  monto: dto.monto,
  pagador: (dto.nombrePagador ?? dto.nombre_pagador)?.trim() || SIN_NOMBRE,
  fecha: new Date(dto.fecha),
});

const aValidacion = (dto: ValidacionDto): Validacion => ({
  ...aPagoAValidar(dto),
  validadoPor: dto.validadoPor ?? dto.validado_por ?? "",
  validadoEl: new Date(dto.validadoEl ?? dto.validado_el ?? dto.fecha),
  propia: dto.propia,
});

function aResultado(dto: ResultadoDto): ResultadoValidacion {
  switch (dto.resultado) {
    case "validado":
    case "ya_validado":
      return { tipo: dto.resultado, validacion: aValidacion(dto.validacion) };
    case "varios":
      return { tipo: "varios", candidatos: dto.candidatos.map(aPagoAValidar) };
    case "no_encontrado":
      return { tipo: "no_encontrado" };
  }
}

export class ValidacionesRepositorioHttp implements ValidacionesRepositorio {
  constructor(private readonly http: AxiosInstance) {}

  async validar(codigo: string, pagoId?: string): Promise<ResultadoValidacion> {
    const { data } = await this.http.post<ResultadoDto>("/validaciones", { codigoSeguridad: codigo, pagoId: pagoId ?? null });
    return aResultado(data);
  }

  async listarMiasDeHoy(): Promise<Validacion[]> {
    const { data } = await this.http.get<ValidacionDto[]>("/validaciones/hoy");
    return data.map(aValidacion);
  }

  async confirmar(pagoId: string): Promise<Validacion> {
    const { data } = await this.http.get<ValidacionDto>(`/validaciones/${pagoId}`);
    return aValidacion(data);
  }
}
