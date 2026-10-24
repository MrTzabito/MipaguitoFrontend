import { z } from "zod";
import { esCelularPeruano, tieneNombreYApellido } from "@/compartido/utilidades";
import { esUsuarioValido, LONGITUD_MINIMA_CLAVE_TEMPORAL } from "../../dominio";

const base = {
  nombre: z.string().refine(tieneNombreYApellido, "Escribe nombre y apellido."),
  telefono: z.string().refine(esCelularPeruano, "El celular tiene 9 dígitos y empieza con 9."),
  usuario: z.string().refine(esUsuarioValido, "Mínimo 4 caracteres: letras minúsculas, números, punto o guion bajo."),
};

export const esquemaEditarTrabajador = z.object({
  ...base,
  claveTemporal: z.string().refine((clave) => !clave || clave.length >= LONGITUD_MINIMA_CLAVE_TEMPORAL, `La contraseña necesita al menos ${LONGITUD_MINIMA_CLAVE_TEMPORAL} caracteres.`),
});

export const esquemaNuevoTrabajador = z.object({
  ...base,
  claveTemporal: z.string().min(LONGITUD_MINIMA_CLAVE_TEMPORAL, `La contraseña temporal necesita al menos ${LONGITUD_MINIMA_CLAVE_TEMPORAL} caracteres.`),
});

export type ValoresFormularioTrabajador = z.infer<typeof esquemaNuevoTrabajador>;
