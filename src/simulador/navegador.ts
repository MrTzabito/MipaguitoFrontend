import { setupWorker } from "msw/browser";
import { manejadores } from "./manejadores";

export async function iniciarSimulador() {
  const worker = setupWorker(...manejadores);
  // Las peticiones que no son de la API (fuentes, assets) pasan sin aviso.
  await worker.start({ onUnhandledFrame: "bypass", quiet: true });
}
