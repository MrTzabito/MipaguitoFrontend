import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ProveedoresApp } from "./aplicacion/proveedores/ProveedoresApp";
import { Enrutador } from "./aplicacion/rutas/Enrutador";
import "./estilos/index.css";

async function arrancar() {
  // Mientras el backend está en desarrollo, MSW lo simula en el navegador (VITE_USE_MOCKS=true).
  // Se compara import.meta.env directo para que el build de producción elimine el simulador.
  if (import.meta.env.VITE_USE_MOCKS === "true") {
    const { iniciarSimulador } = await import("./simulador/navegador");
    await iniciarSimulador();
    // Botón flotante "Simular Yape": hace de celular del cliente para probar la validación.
    const { montarCelularDelCliente } = await import("./simulador/panel/montar");
    montarCelularDelCliente();
  }

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ProveedoresApp>
        <Enrutador />
      </ProveedoresApp>
    </StrictMode>,
  );
}

void arrancar();
