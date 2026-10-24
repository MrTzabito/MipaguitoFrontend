/**
 * Regla de negocio: todo pago que llega es real (lo capta el celular del dueño).
 * Lo único que cambia es si un trabajador ya lo validó para entregar el producto.
 */
export type EstadoPago = "pendiente" | "validado";

export const SIN_NOMBRE = "Sin nombre";

export type ValidacionDePago = { validadoPor: string; validadoEl: Date };

/** Datos que se registran de cada pago: cliente, código de seguridad, monto y fecha. */
export type Pago = {
  id: string;
  /** Nombre del cliente que reporta Yape; `SIN_NOMBRE` si no llega. */
  pagador: string;
  /** Código de 3 dígitos que el cliente ve en su Yape y le dicta al trabajador. */
  codigoSeguridad: string;
  monto: number;
  fecha: Date;
  /** Lo agrega el sistema cuando un trabajador valida el pago. */
  validacion?: ValidacionDePago;
};

export const estadoDePago = (pago: Pick<Pago, "validacion">): EstadoPago => (pago.validacion ? "validado" : "pendiente");

/** "Rosa Mamani" → "Rosa M." (para listas en celular). */
export function nombreCortoPagador(pago: Pick<Pago, "pagador">) {
  if (pago.pagador === SIN_NOMBRE) return SIN_NOMBRE;
  const [nombre, apellido] = pago.pagador.split(" ");
  return apellido ? `${nombre} ${apellido[0]}.` : (nombre ?? pago.pagador);
}
