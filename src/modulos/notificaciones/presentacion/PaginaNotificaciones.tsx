import { useState } from "react";
import { useNavigate } from "react-router";
import { EstadoVacio, EstadoError, EncabezadoPagina, EsqueletoDato } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { useAhora, useVolver } from "@/compartido/hooks";
import { Boton, Tarjeta, Segmentado } from "@/compartido/ui";
import { contarSinLeer, filtrarPorPestana, type Notificacion, type PestanaNotificaciones } from "../dominio/notificacion";
import { ItemNotificacion } from "./ItemNotificacion";
import { useMarcarLeida, useMarcarTodasLeidas, useNotificaciones } from "./useNotificaciones";

export function PaginaNotificaciones() {
  const navigate = useNavigate();
  const ahora = useAhora();
  const volver = useVolver(rutas.inicio("titular"));
  const notificaciones = useNotificaciones();
  const marcarLeida = useMarcarLeida();
  const marcarTodas = useMarcarTodasLeidas();
  const [pestana, setPestana] = useState<PestanaNotificaciones>("todas");
  const visibles = filtrarPorPestana(notificaciones.data ?? [], pestana);
  const sinLeer = contarSinLeer(visibles);

  const abrir = (n: Notificacion) => {
    if (!n.leida) marcarLeida.mutate(n.id);
    if (n.pagoId) void navigate(rutas.detallePago("titular", n.pagoId));
    else if (n.tipo === "suscripcion") void navigate(rutas.titular.suscripcion);
  };

  return (
    <div className="flex flex-col gap-4 max-w-[720px]">
      <EncabezadoPagina
        title="Notificaciones"
        subtitle={notificaciones.data ? (sinLeer ? `${sinLeer} sin leer` : "Todo leído") : undefined}
        onBack={volver}
        actions={sinLeer > 0 && <Boton variant="ghost" size="sm" icon="check" onClick={() => marcarTodas.mutate()}>Marcar todo como leído</Boton>}
      />
      {(
        <Segmentado
          value={pestana}
          onChange={setPestana}
          options={[{ value: "todas", label: "Todas" }, { value: "pagos", label: "Pagos" }, { value: "avisos", label: "Avisos" }]}
          className="self-start"
        />
      )}
      {notificaciones.isError ? (
        <EstadoError error={notificaciones.error} onRetry={() => void notificaciones.refetch()} />
      ) : notificaciones.isPending ? (
        <EsqueletoDato className="h-[300px]" />
      ) : visibles.length === 0 ? (
        <Tarjeta><EstadoVacio icon="bell" title="Sin notificaciones" text="Aquí te avisamos de cada pago nuevo y de tu suscripción." /></Tarjeta>
      ) : (
        <div className="bg-surface border border-line rounded-lg overflow-hidden divide-y divide-line">
          {visibles.map((n) => <ItemNotificacion key={n.id} notificacion={n} ahora={ahora} onOpen={() => abrir(n)} />)}
        </div>
      )}
    </div>
  );
}
