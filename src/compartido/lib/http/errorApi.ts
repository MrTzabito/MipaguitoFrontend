import { isAxiosError } from "axios";

export type CodigoErrorApi =
  | "sin_conexion"
  | "no_autorizado"
  | "prohibido"
  | "no_encontrado"
  | "validacion"
  | "conflicto"
  | "servidor"
  | "desconocido";

/** Error normalizado: el resto de la app no necesita conocer Axios. */
export class ErrorApi extends Error {
  readonly codigo: CodigoErrorApi;
  readonly estado?: number;
  /** Código de negocio que envía el backend en `detail.code` (ej. "limite_trabajadores"). */
  readonly codigoNegocio?: string;

  constructor(mensaje: string, codigo: CodigoErrorApi, estado?: number, codigoNegocio?: string) {
    super(mensaje);
    this.name = "ErrorApi";
    this.codigo = codigo;
    this.estado = estado;
    this.codigoNegocio = codigoNegocio;
  }
}

const CODIGO_POR_ESTADO: Record<number, CodigoErrorApi> = {
  401: "no_autorizado",
  403: "prohibido",
  404: "no_encontrado",
  409: "conflicto",
  422: "validacion",
};

const MENSAJE_POR_CODIGO: Record<CodigoErrorApi, string> = {
  sin_conexion: "No hay conexión. Revisa tu internet e intenta otra vez.",
  no_autorizado: "Tu sesión terminó. Vuelve a entrar.",
  prohibido: "No tienes permiso para hacer esto.",
  no_encontrado: "No encontramos lo que buscas.",
  validacion: "Revisa los datos e intenta otra vez.",
  conflicto: "No se pudo completar la acción.",
  servidor: "Tuvimos un problema. Intenta otra vez en un momento.",
  desconocido: "Algo salió mal. Intenta otra vez.",
};

/** FastAPI responde `{ detail: "texto" }` o `{ detail: { code, message } }`. */
type CuerpoError = { detail?: string | { code?: string; message?: string } };

export function aErrorApi(error: unknown): ErrorApi {
  if (error instanceof ErrorApi) return error;
  if (!isAxiosError<CuerpoError>(error)) return new ErrorApi(MENSAJE_POR_CODIGO.desconocido, "desconocido");
  if (!error.response) return new ErrorApi(MENSAJE_POR_CODIGO.sin_conexion, "sin_conexion");

  const { status, data } = error.response;
  const codigo = CODIGO_POR_ESTADO[status] ?? (status >= 500 ? "servidor" : "desconocido");
  const detail = data?.detail;
  const mensaje = typeof detail === "string" ? detail : detail?.message;
  const codigoNegocio = typeof detail === "object" ? detail?.code : undefined;
  return new ErrorApi(mensaje || MENSAJE_POR_CODIGO[codigo], codigo, status, codigoNegocio);
}

export function mensajeDeError(error: unknown) {
  return aErrorApi(error).message;
}
