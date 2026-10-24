import type { Rol } from "@/compartido/tipos";
import type { EstadoAccesoNegocio, Usuario } from "../dominio";

export type UsuarioDto = {
  id: string;
  nombre: string;
  rol: Rol;
  identificador: string;
  negocio: {
    id: string;
    nombre: string;
    acceso: EstadoAccesoNegocio;
    suscripcionVenceEl?: string | null;
    /** Compatibilidad temporal con respuestas anteriores. */
    suscripcion_vence_el?: string | null;
  } | null;
};

export type RespuestaInicioSesionDto = {
  accessToken?: string;
  tokenType?: "bearer";
  usuario: UsuarioDto;
  /** Compatibilidad temporal con respuestas anteriores. */
  access_token?: string;
  token_type?: "bearer";
};

export const aUsuario = (dto: UsuarioDto): Usuario => ({
  id: dto.id,
  nombre: dto.nombre,
  rol: dto.rol,
  identificador: dto.identificador,
  negocio: dto.negocio
    ? {
        id: dto.negocio.id,
        nombre: dto.negocio.nombre,
        acceso: dto.negocio.acceso,
        suscripcionVenceEl: (dto.negocio.suscripcionVenceEl ?? dto.negocio.suscripcion_vence_el)
          ? new Date(dto.negocio.suscripcionVenceEl ?? dto.negocio.suscripcion_vence_el!)
          : undefined,
      }
    : undefined,
});
