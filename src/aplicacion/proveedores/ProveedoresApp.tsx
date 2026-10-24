import { QueryClientProvider } from "@tanstack/react-query";
import React, { useState } from "react";
import { ProveedorSesion } from "@/modulos/autenticacion";
import { ProveedorTema } from "@/compartido/hooks";
import { crearClienteConsultas } from "@/compartido/lib/clienteConsultas";
import { ProveedorAvisos } from "@/compartido/ui";

export function ProveedoresApp({ children }: { children: React.ReactNode }) {
  const [clienteConsultas] = useState(crearClienteConsultas);
  return (
    <QueryClientProvider client={clienteConsultas}>
      <ProveedorTema>
        <ProveedorAvisos>
          <ProveedorSesion>{children}</ProveedorSesion>
        </ProveedorAvisos>
      </ProveedorTema>
    </QueryClientProvider>
  );
}
