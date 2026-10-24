/**
 * Regla de negocio: el trabajador no ve los pagos del negocio. Solo escribe el código
 * de seguridad (3 dígitos) que el cliente le muestra en su Yape y el sistema le dice
 * si ese pago existe. Cada pago se valida una sola vez y solo el mismo día.
 */
export const LONGITUD_CODIGO_SEGURIDAD = 3;

export const esCodigoSeguridad = (codigo: string) => new RegExp(`^\\d{${LONGITUD_CODIGO_SEGURIDAD}}$`).test(codigo);

/** Lo mínimo que el trabajador necesita para comparar con la pantalla del cliente. */
export type PagoAValidar = { id: string; monto: number; pagador: string; fecha: Date };

export type Validacion = PagoAValidar & {
  validadoPor: string;
  validadoEl: Date;
  /** Si la hizo el trabajador que consulta. */
  propia: boolean;
};

export type ResultadoValidacion =
  /** El pago existía y quedó validado ahora: se puede entregar. */
  | { tipo: "validado"; validacion: Validacion }
  /** El pago existe pero ya se validó antes: no se entrega de nuevo. */
  | { tipo: "ya_validado"; validacion: Validacion }
  /** Dos o más pagos de hoy comparten el código: hay que elegir el que muestra el cliente. */
  | { tipo: "varios"; candidatos: PagoAValidar[] }
  | { tipo: "no_encontrado" };

export class CodigoSeguridadInvalido extends Error {
  constructor() {
    super(`El código de seguridad tiene ${LONGITUD_CODIGO_SEGURIDAD} dígitos.`);
    this.name = "CodigoSeguridadInvalido";
  }
}

export type CierreDeCaja = { cantidad: number; total: number };

export const cierreDeCaja = (validaciones: Validacion[]): CierreDeCaja => ({
  cantidad: validaciones.length,
  total: Math.round(validaciones.reduce((s, v) => s + v.monto, 0) * 100) / 100,
});

export interface ValidacionesRepositorio {
  /** Valida el pago de hoy con ese código; `pagoId` desempata cuando hay varios. */
  validar(codigo: string, pagoId?: string): Promise<ResultadoValidacion>;
  /** Validaciones que hizo hoy el trabajador autenticado. */
  listarMiasDeHoy(): Promise<Validacion[]>;
  /** Vuelve a consultar una validación propia (para el cierre de caja). */
  confirmar(pagoId: string): Promise<Validacion>;
}
