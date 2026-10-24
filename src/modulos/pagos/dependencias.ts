// Raíz de composición del módulo de pagos.
import { clienteHttp } from "@/compartido/lib/http";
import { crearCasosDeUsoPagos } from "./casos-de-uso/casosDeUsoPagos";
import { PagosRepositorioHttp } from "./infraestructura/PagosRepositorioHttp";

export const casosDeUsoPagos = crearCasosDeUsoPagos(new PagosRepositorioHttp(clienteHttp));
