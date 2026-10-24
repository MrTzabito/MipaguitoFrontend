// Raíz de composición del módulo de negocios. Filtros y alertas son reglas puras del dominio;
// las escrituras van directo al repositorio, así que no hay capa de aplicación.
import { clienteHttp } from "@/compartido/lib/http";
import type { NegociosRepositorio } from "./dominio";
import { NegociosRepositorioHttp } from "./infraestructura/NegociosRepositorioHttp";

export const negociosRepositorio: NegociosRepositorio = new NegociosRepositorioHttp(clienteHttp);
