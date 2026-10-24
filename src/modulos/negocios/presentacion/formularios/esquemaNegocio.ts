import { z } from "zod";
import { RUBROS } from "@/compartido/constantes/rubros";
import { esCelularPeruano, esCorreo, esRuc, formatearCelular, tieneNombreYApellido } from "@/compartido/utilidades";
import type { DatosMiNegocio, DatosNegocio, MiNegocio, Negocio } from "../../dominio";

const rucCampo = z.string().refine(esRuc, "El RUC tiene 11 dígitos y empieza con 10 o 20.");
const negocioCampos = {
  nombre: z.string().trim().min(1, "Escribe el nombre del negocio."),
  rubro: z.string().min(1),
  distrito: z.string().trim().min(1, "Escribe el distrito."),
  direccion: z.string().trim(),
  ruc: rucCampo,
};

export const esquemaFormularioNegocio = z.object({
  ...negocioCampos,
  titularNombre: z.string().refine(tieneNombreYApellido, "Escribe nombre y apellidos del titular."),
  titularTelefono: z.string().refine(esCelularPeruano, "El celular tiene 9 dígitos y empieza con 9."),
  titularEmail: z.string().trim().refine(esCorreo, "Revisa el correo: falta la @ o el dominio."),
  contrasenaTitular: z.string(),
  planId: z.string(),
});
export type ValoresFormularioNegocio = z.infer<typeof esquemaFormularioNegocio>;

export const valoresNegocio = (n?: Negocio): ValoresFormularioNegocio => ({
  nombre: n?.nombre ?? "",
  rubro: n?.rubro ?? RUBROS[0],
  distrito: n?.distrito ?? "",
  direccion: n?.direccion ?? "",
  ruc: n?.ruc ?? "",
  titularNombre: n?.titular.nombre ?? "",
  titularTelefono: n?.titular.telefono ?? "",
  titularEmail: n?.titular.email ?? "",
  contrasenaTitular: "",
  planId: "",
});

export const aDatosNegocio = (v: ValoresFormularioNegocio): DatosNegocio => ({
  nombre: v.nombre,
  rubro: v.rubro,
  distrito: v.distrito,
  direccion: v.direccion,
  ruc: v.ruc,
  titular: { nombre: v.titularNombre.trim(), telefono: formatearCelular(v.titularTelefono), email: v.titularEmail },
});

export const esquemaFormularioMiNegocio = z.object({
  ...negocioCampos,
  telefono: z.string().refine(esCelularPeruano, "El celular tiene 9 dígitos y empieza con 9."),
});
export type ValoresFormularioMiNegocio = z.infer<typeof esquemaFormularioMiNegocio>;

export const valoresMiNegocio = (n: MiNegocio): ValoresFormularioMiNegocio => ({
  nombre: n.nombre,
  rubro: n.rubro,
  distrito: n.distrito,
  direccion: n.direccion,
  ruc: n.ruc,
  telefono: n.titular.telefono,
});

export const aDatosMiNegocio = (v: ValoresFormularioMiNegocio): DatosMiNegocio => ({ ...v, telefono: formatearCelular(v.telefono) });
