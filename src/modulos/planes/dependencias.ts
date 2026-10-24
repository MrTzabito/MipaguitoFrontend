// Raíz de composición del módulo: única pieza que conoce la implementación concreta.
// El CRUD de planes no tiene reglas que coordinar, así que no hay capa de aplicación.
import { clienteHttp } from "@/compartido/lib/http";
import type { PlanesRepositorio } from "./dominio";
import { PlanesRepositorioHttp } from "./infraestructura/PlanesRepositorioHttp";

export const planesRepositorio: PlanesRepositorio = new PlanesRepositorioHttp(clienteHttp);
