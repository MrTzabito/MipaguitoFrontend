import { z } from "zod";
import { LIMITE_TRABAJADORES, redondearPrecio, type DatosPlan, type Plan } from "../../dominio";

export const esquemaFormularioPlan = z.object({
  nombre: z.string().trim().min(1, "Ponle un nombre al plan."),
  precio: z
    .string()
    .trim()
    .refine((v) => v !== "" && Number.isFinite(Number(v)) && Number(v) >= 0, "Escribe el precio en soles, por ejemplo 29.90."),
  maxTrabajadores: z
    .string()
    .trim()
    .refine((v) => {
      const n = Number(v);
      return Number.isInteger(n) && n >= LIMITE_TRABAJADORES.minimo && n <= LIMITE_TRABAJADORES.maximo;
    }, `Entre ${LIMITE_TRABAJADORES.minimo} y ${LIMITE_TRABAJADORES.maximo} trabajadores.`),
  descripcion: z.string().trim(),
});

export type ValoresFormularioPlan = z.infer<typeof esquemaFormularioPlan>;

export const valoresIniciales = (plan: Plan | null): ValoresFormularioPlan => ({
  nombre: plan?.nombre ?? "",
  precio: plan ? String(plan.precio) : "",
  maxTrabajadores: plan ? String(plan.maxTrabajadores) : "",
  descripcion: plan?.descripcion ?? "",
});

export const aDatosPlan = (v: ValoresFormularioPlan): DatosPlan => ({
  nombre: v.nombre,
  precio: redondearPrecio(Number(v.precio)),
  maxTrabajadores: Number(v.maxTrabajadores),
  descripcion: v.descripcion,
});
