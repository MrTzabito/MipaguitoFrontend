import type React from "react";
import { useParams } from "react-router";
import { EstadoError, EstadoVacio, EncabezadoPagina } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { useVolver } from "@/compartido/hooks";
import { ErrorApi } from "@/compartido/lib/http";
import { Boton, Esqueleto, Tarjeta } from "@/compartido/ui";
import { FichaPago } from "../componentes/FichaPago";
import { usePago } from "../hooks/usePagos";

export function PaginaDetallePago() {
  const { id = "" } = useParams();
  const volver = useVolver(rutas.pagos("titular"));
  const pago = usePago(id);

  let contenido: React.ReactNode;
  if (pago.data) {
    contenido = <FichaPago pago={pago.data} />;
  } else if (pago.isError) {
    const noExiste = pago.error instanceof ErrorApi && pago.error.codigo === "no_encontrado";
    contenido = noExiste ? (
      <Tarjeta><EstadoVacio icon="alert" title="No encontramos ese pago" text="Puede que ya no esté disponible." action={<Boton onClick={volver}>Volver</Boton>} /></Tarjeta>
    ) : (
      <EstadoError error={pago.error} onRetry={() => void pago.refetch()} />
    );
  } else {
    contenido = <Esqueleto className="h-[520px] !rounded-lg" />;
  }

  return (
    <div className="flex flex-col gap-4 max-w-[520px] w-full mx-auto">
      <EncabezadoPagina title="Detalle del pago" onBack={volver} />
      {contenido}
    </div>
  );
}
