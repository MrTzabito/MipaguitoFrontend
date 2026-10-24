export const LONGITUD_MINIMA_CONTRASENA = 8;

export const esCodigoDeVerificacion = (codigo: string) => /^\d{6}$/.test(codigo);

export const esContrasenaSegura = (contrasena: string) => contrasena.length >= LONGITUD_MINIMA_CONTRASENA;
