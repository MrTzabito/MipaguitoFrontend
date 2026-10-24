// Raíz de composición del módulo de trabajadores.
import { clienteHttp } from "@/compartido/lib/http";
import { crearCasosDeUsoTrabajadores } from "./casos-de-uso/casosDeUsoTrabajadores";
import { TrabajadoresRepositorioHttp } from "./infraestructura/TrabajadoresRepositorioHttp";

export const casosDeUsoTrabajadores = crearCasosDeUsoTrabajadores(new TrabajadoresRepositorioHttp(clienteHttp));
