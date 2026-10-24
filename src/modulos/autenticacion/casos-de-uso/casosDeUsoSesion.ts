import { ErrorApi } from "@/compartido/lib/http";
import type { AlmacenToken, RepositorioAutenticacion, Credenciales, Usuario } from "../dominio";

type Dependencias = { repositorio: RepositorioAutenticacion; almacenToken: AlmacenToken };

/** Coordina el repositorio remoto con el almacén local del token. */
export function crearCasosDeUsoSesion({ repositorio, almacenToken }: Dependencias) {
  return {
    async iniciarSesion(credenciales: Credenciales): Promise<Usuario> {
      const sesion = await repositorio.iniciarSesion({ usuario: credenciales.usuario.trim(), contrasena: credenciales.contrasena });
      almacenToken.guardar(sesion.token);
      return sesion.usuario;
    },

    /** Recupera la sesión guardada al abrir la app. `null` si no hay o si expiró. */
    async restaurarSesion(): Promise<Usuario | null> {
      const token = almacenToken.leer();
      if (!token) return null;
      try {
        return await repositorio.obtenerUsuarioActual();
      } catch (error) {
        if (error instanceof ErrorApi && error.codigo === "no_autorizado") {
          // Token inválido o expirado: bórralo para no volver a intentarlo
          almacenToken.borrar();
          return null;
        }
        // Para otros errores (red, server), mantén el token y reintenta después
        throw error;
      }
    },

    async cerrarSesion(): Promise<void> {
      try {
        await repositorio.cerrarSesion();
      } finally {
        // Aunque el servidor no responda, la sesión local se cierra.
        almacenToken.borrar();
      }
    },

    expirarSesion() {
      almacenToken.borrar();
    },
  };
}

export type CasosDeUsoSesion = ReturnType<typeof crearCasosDeUsoSesion>;
