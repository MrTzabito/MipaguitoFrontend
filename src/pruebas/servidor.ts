import { setupServer } from "msw/node";
import { manejadores } from "@/simulador/manejadores";

/** El mismo backend simulado del navegador, para pruebas de integración. */
export const servidor = setupServer(...manejadores);
