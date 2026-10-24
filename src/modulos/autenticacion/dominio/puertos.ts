import type { Usuario } from "./usuario";

export type Credenciales = { usuario: string; contrasena: string };

export type Sesion = { token: string; usuario: Usuario };

export interface RepositorioAutenticacion {
  iniciarSesion(credenciales: Credenciales): Promise<Sesion>;
  obtenerUsuarioActual(): Promise<Usuario>;
  cerrarSesion(): Promise<void>;
  cambiarContrasena(actual: string, nueva: string): Promise<void>;
  refrescarSesion(): Promise<Sesion>;
  /** Envía un código de 6 dígitos. Devuelve a dónde se envió (correo o celular enmascarado). */
  solicitarCodigoRecuperacion(identificador: string): Promise<{ destino: string }>;
  verificarCodigoRecuperacion(identificador: string, codigo: string): Promise<{ tokenRecuperacion: string }>;
  restablecerContrasena(tokenRecuperacion: string, nueva: string): Promise<void>;
}

/** Dónde vive el token de acceso entre recargas. */
export interface AlmacenToken {
  leer(): string | null;
  guardar(token: string): void;
  borrar(): void;
}
