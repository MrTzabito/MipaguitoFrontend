// Raíz de composición del módulo de notificaciones (lectura y marcado: sin capa de aplicación).
import { clienteHttp } from "@/compartido/lib/http";
import type { NotificacionesRepositorio } from "./dominio/notificacion";
import { NotificacionesRepositorioHttp } from "./infraestructura/NotificacionesRepositorioHttp";

export const notificacionesRepositorio: NotificacionesRepositorio = new NotificacionesRepositorioHttp(clienteHttp);
