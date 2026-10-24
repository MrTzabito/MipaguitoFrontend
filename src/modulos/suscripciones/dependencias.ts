// Raíz de composición del módulo. Las reglas de vigencia y renovación son funciones puras
// del dominio; el resto es lectura/escritura directa, por eso no hay capa de aplicación.
import { clienteHttp } from "@/compartido/lib/http";
import type { SuscripcionesRepositorio } from "./dominio";
import { SuscripcionesRepositorioHttp } from "./infraestructura/SuscripcionesRepositorioHttp";

export const suscripcionesRepositorio: SuscripcionesRepositorio = new SuscripcionesRepositorioHttp(clienteHttp);
