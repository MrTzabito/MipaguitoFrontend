import type { Rol } from "@/compartido/tipos";

export type EstadoAccesoNegocio = "activo" | "suscripcion_vencida" | "cuenta_suspendida";

export type NegocioDelUsuario = {
  id: string;
  nombre: string;
  acceso: EstadoAccesoNegocio;
  suscripcionVenceEl?: Date;
};

export type Usuario = {
  id: string;
  nombre: string;
  rol: Rol;
  /** Correo (admin, titular) o nombre de usuario (trabajador). */
  identificador: string;
  /** Titulares y trabajadores pertenecen a un negocio; el admin no. */
  negocio?: NegocioDelUsuario;
};

const NOMBRE_ROL: Record<Rol, string> = { admin: "Administrador", titular: "Titular", trabajador: "Trabajador" };

export const nombreDelRol = (rol: Rol) => NOMBRE_ROL[rol];

/** "Trabajador · Bodega Doña Rosa" o "Administrador de MiPaguito" */
export function descripcionDelUsuario(u: Usuario) {
  return u.negocio ? `${NOMBRE_ROL[u.rol]} · ${u.negocio.nombre}` : `${NOMBRE_ROL[u.rol]} de MiPaguito`;
}

/** Motivo por el que el usuario no puede ver pagos, o `null` si tiene acceso. */
export function motivoDeBloqueo(u: Usuario): Exclude<EstadoAccesoNegocio, "activo"> | null {
  if (!u.negocio || u.negocio.acceso === "activo") return null;
  return u.negocio.acceso;
}
