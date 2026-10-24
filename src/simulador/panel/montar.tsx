import { createRoot } from "react-dom/client";
import { CelularDelCliente } from "./CelularDelCliente";

/** Monta el panel en su propia raíz, fuera de la app, para no mezclarlo con el código real. */
export function montarCelularDelCliente() {
  const contenedor = document.createElement("div");
  document.body.appendChild(contenedor);
  createRoot(contenedor).render(<CelularDelCliente />);
}
