// Raíz de composición del módulo de autenticación.
import { clienteHttp, configurarClienteHttp } from "@/compartido/lib/http";
import { crearCasosDeUsoSesion } from "./casos-de-uso/casosDeUsoSesion";
import type { RepositorioAutenticacion } from "./dominio";
import { almacenTokenLocal } from "./infraestructura/almacenTokenLocal";
import { RepositorioAutenticacionHttp } from "./infraestructura/RepositorioAutenticacionHttp";

export const repositorioAutenticacion: RepositorioAutenticacion = new RepositorioAutenticacionHttp(clienteHttp);

export const casosDeUsoSesion = crearCasosDeUsoSesion({ repositorio: repositorioAutenticacion, almacenToken: almacenTokenLocal });

/** Hace que cada petición lleve el token y que un 401 intente refrescar automáticamente. */
export function conectarSesionConHttp(alExpirarSesion: () => void) {
  configurarClienteHttp({
    obtenerToken: () => almacenTokenLocal.leer(),
    refrescar: async () => {
      try {
        const sesion = await repositorioAutenticacion.refrescarSesion();
        almacenTokenLocal.guardar(sesion.token);
        return sesion.token;
      } catch {
        return null;
      }
    },
    alExpirarSesion,
  });
}
