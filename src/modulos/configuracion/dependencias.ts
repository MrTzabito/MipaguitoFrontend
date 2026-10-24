// Raíz de composición del módulo de configuración de la plataforma.
import { clienteHttp } from "@/compartido/lib/http";
import type { ConfiguracionRepositorio } from "./dominio/configuracion";
import { ConfiguracionRepositorioHttp } from "./infraestructura/ConfiguracionRepositorioHttp";

export const configuracionRepositorio: ConfiguracionRepositorio = new ConfiguracionRepositorioHttp(clienteHttp);
