import axios from "axios";
import { entorno } from "../../configuracion/entorno";
import { aErrorApi } from "./errorApi";

type OpcionesCliente = {
  obtenerToken: () => string | null;
  refrescar: () => Promise<string | null>;
  alExpirarSesion: () => void;
};

let opciones: OpcionesCliente = {
  obtenerToken: () => null,
  refrescar: () => Promise.resolve(null),
  alExpirarSesion: () => {},
};

let refrescandoToken = false;
let promesaRefrescoPendiente: Promise<string | null> | null = null;

type ConfigConReintento = { url?: string; headers: Record<string, string>; _reintentoTrasRefresco?: boolean };

function esSolicitudDeRefresh(config?: ConfigConReintento) {
  return config?.url?.replace(/\?.*$/, "").endsWith("/auth/refresh") ?? false;
}

/**
 * La autenticación se inyecta desde la capa `aplicacion/` para que
 * `compartido` no dependa del módulo de autenticación.
 */
export function configurarClienteHttp(nuevas: OpcionesCliente) {
  opciones = nuevas;
}

export const clienteHttp = axios.create({
  baseURL: entorno.apiUrl,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // Enviar cookies (refresh token)
});

clienteHttp.interceptors.request.use((config) => {
  const token = opciones.obtenerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

clienteHttp.interceptors.response.use(
  (respuesta) => respuesta,
  async (error: unknown) => {
    const errorApi = aErrorApi(error);
    const config = (error as { config?: ConfigConReintento }).config;
    const puedeRefrescar = !esSolicitudDeRefresh(config) && !config?._reintentoTrasRefresco;

    // Solo intentar refrescar en 401 si hay sesión activa
    if (errorApi.codigo === "no_autorizado" && puedeRefrescar && opciones.obtenerToken()) {
      try {
        // Evitar múltiples refrescos simultáneos
        if (!refrescandoToken) {
          refrescandoToken = true;
          try {
            promesaRefrescoPendiente = opciones.refrescar();
            const nuevoToken = await promesaRefrescoPendiente;

            if (nuevoToken) {
              // Reintentar la petición original con el nuevo token
              if (config) {
                config._reintentoTrasRefresco = true;
                config.headers.Authorization = `Bearer ${nuevoToken}`;
                return clienteHttp.request(config);
              }
            }
          } finally {
            refrescandoToken = false;
            promesaRefrescoPendiente = null;
          }
        } else if (promesaRefrescoPendiente) {
          // Esperar a que termine el refresco en curso
          const nuevoToken = await promesaRefrescoPendiente;
          if (nuevoToken && config) {
            config._reintentoTrasRefresco = true;
            config.headers.Authorization = `Bearer ${nuevoToken}`;
            return clienteHttp.request(config);
          }
        }
      } catch {
        // El refresh falló: expira la sesión
        opciones.alExpirarSesion();
      }
    }

    // Si no hay token, sesión expiró o el refresh falló
    if (errorApi.codigo === "no_autorizado") {
      opciones.alExpirarSesion();
    }

    return Promise.reject(errorApi);
  },
);
