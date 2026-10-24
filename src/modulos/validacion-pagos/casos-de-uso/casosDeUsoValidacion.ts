import { soloDigitos } from "@/compartido/utilidades";
import { cierreDeCaja, CodigoSeguridadInvalido, esCodigoSeguridad, type ValidacionesRepositorio } from "../dominio";

export function crearCasosDeUsoValidacion(repositorio: ValidacionesRepositorio) {
  const normalizar = (codigo: string) => {
    const limpio = soloDigitos(codigo);
    if (!esCodigoSeguridad(limpio)) throw new CodigoSeguridadInvalido();
    return limpio;
  };

  return {
    async validarCodigo(codigo: string) {
      return repositorio.validar(normalizar(codigo));
    },

    /** Cuando el código coincide con varios pagos, el trabajador elige el que le muestra el cliente. */
    async elegirPago(codigo: string, pagoId: string) {
      return repositorio.validar(normalizar(codigo), pagoId);
    },

    misValidacionesDeHoy: () => repositorio.listarMiasDeHoy(),

    confirmarValidacion: (pagoId: string) => repositorio.confirmar(pagoId),

    /** Al cerrar caja se vuelve a consultar todo al sistema y se resume lo cobrado. */
    async confirmarCierreDeCaja() {
      const validaciones = await repositorio.listarMiasDeHoy();
      return { validaciones, ...cierreDeCaja(validaciones) };
    },
  };
}
