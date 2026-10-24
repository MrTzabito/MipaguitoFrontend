// Raíz de composición del módulo de reportes (los agregados los calcula el backend).
import { clienteHttp } from "@/compartido/lib/http";
import type { ReportesRepositorio } from "./dominio/reporte";
import { ReportesRepositorioHttp } from "./infraestructura/ReportesRepositorioHttp";

export const reportesRepositorio: ReportesRepositorio = new ReportesRepositorioHttp(clienteHttp);
