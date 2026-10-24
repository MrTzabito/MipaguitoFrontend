// Raíz de composición del módulo de auditoría (solo lectura: sin capa de aplicación).
import { clienteHttp } from "@/compartido/lib/http";
import type { AuditoriaRepositorio } from "./dominio/auditoria";
import { AuditoriaRepositorioHttp } from "./infraestructura/AuditoriaRepositorioHttp";

export const auditoriaRepositorio: AuditoriaRepositorio = new AuditoriaRepositorioHttp(clienteHttp);
