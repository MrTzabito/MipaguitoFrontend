// Raíz de composición del módulo de validación de pagos.
import { clienteHttp } from "@/compartido/lib/http";
import { crearCasosDeUsoValidacion } from "./casos-de-uso/casosDeUsoValidacion";
import { ValidacionesRepositorioHttp } from "./infraestructura/ValidacionesRepositorioHttp";

export const casosDeUsoValidacion = crearCasosDeUsoValidacion(new ValidacionesRepositorioHttp(clienteHttp));
