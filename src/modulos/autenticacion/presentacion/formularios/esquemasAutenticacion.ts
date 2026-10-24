import { z } from "zod";
import { LONGITUD_MINIMA_CONTRASENA, esCodigoDeVerificacion, esContrasenaSegura } from "../../dominio";

export const esquemaInicioSesion = z.object({
  usuario: z.string().trim().min(1, "Escribe tu usuario o correo."),
  contrasena: z.string().min(1, "Escribe tu contraseña."),
});
export type ValoresInicioSesion = z.infer<typeof esquemaInicioSesion>;

const contrasenaNueva = z.string().refine(esContrasenaSegura, `La contraseña necesita al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`);

export const esquemaCambiarContrasena = z
  .object({
    actual: z.string().min(1, "Escribe tu contraseña actual."),
    nueva: contrasenaNueva,
    repetir: z.string(),
  })
  .refine((v) => v.nueva === v.repetir, { message: "Las contraseñas nuevas no coinciden.", path: ["repetir"] });
export type CambiarContrasenaValores = z.infer<typeof esquemaCambiarContrasena>;

export const esquemaIdentificador = z.object({ identificador: z.string().trim().min(1, "Escribe tu usuario, correo o celular.") });
export const esquemaCodigo = z.object({ codigo: z.string().refine(esCodigoDeVerificacion, "El código tiene 6 dígitos. Revisa tu correo o SMS.") });
export const esquemaNuevaContrasena = z.object({ nueva: contrasenaNueva });
