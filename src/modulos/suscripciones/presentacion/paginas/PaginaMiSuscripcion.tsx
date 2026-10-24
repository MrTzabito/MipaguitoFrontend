import { EstadoVacio, EstadoError, EncabezadoPagina, TituloSeccion, EsqueletoDato } from "@/compartido/componentes";
import { useVolver } from "@/compartido/hooks";
import { rutas } from "@/compartido/constantes/rutas";
import { Boton, Tarjeta, Icono, useAviso, type NombreIcono } from "@/compartido/ui";
import { DURACION_PLAN_DIAS } from "@/modulos/planes/dominio";
import { trabajadoresActivos, useEquipo } from "@/modulos/trabajadores";
import { HistorialSuscripciones } from "../componentes/HistorialSuscripciones";
import { TarjetaSuscripcion } from "../componentes/TarjetaSuscripcion";
import { useMiSuscripcion } from "../hooks/useSuscripciones";

export function PaginaMiSuscripcion() {
  const toast = useAviso();
  const volver = useVolver(rutas.titular.mas);
  const { resumen, ahora, isPending, isError, error, refetch } = useMiSuscripcion();
  const equipo = useEquipo();

  return (
    <div className="flex flex-col gap-5 max-w-[760px]">
      <EncabezadoPagina title="Mi suscripción" onBack={volver} />
      {isError ? (
        <EstadoError error={error} onRetry={() => void refetch()} />
      ) : isPending || !resumen ? (
        <EsqueletoDato className="h-[320px]" />
      ) : !resumen.actual ? (
        <Tarjeta><EstadoVacio icon="card" title="Aún no tienes un plan" text="El equipo de MiPaguito te asignará uno para empezar." /></Tarjeta>
      ) : (
        <TarjetaSuscripcion
          actual={resumen.actual}
          proxima={resumen.proxima}
          trabajadoresActivos={equipo.data && trabajadoresActivos(equipo.data)}
          ahora={ahora}
          footer={
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between pt-1">
              <p className="text-sm text-muted">Las renovaciones las registra el equipo de MiPaguito.</p>
              <Boton variant="outline" size="sm" icon="refresh" onClick={() => toast({ title: "Pedido enviado", meta: "El equipo de MiPaguito te escribirá para renovar." })}>
                Pedir renovación
              </Boton>
            </div>
          }
        />
      )}
      <ComoFunciona maxTrabajadores={resumen?.actual?.plan.maxTrabajadores} />
      {resumen && resumen.historial.length > 0 && (
        <div className="flex flex-col gap-3">
          <TituloSeccion>Historial</TituloSeccion>
          <HistorialSuscripciones historial={resumen.historial} ahora={ahora} />
        </div>
      )}
    </div>
  );
}

function ComoFunciona({ maxTrabajadores }: { maxTrabajadores?: number }) {
  const puntos: [NombreIcono, string][] = [
    ["calendar", `Cada plan dura ${DURACION_PLAN_DIAS} días.`],
    ["refresh", "Si renuevas antes de que venza, el nuevo periodo empieza cuando termina el actual. No pierdes días."],
    ["lock", "Si vence, tú y tus trabajadores dejan de ver los pagos hasta renovar."],
  ];
  if (maxTrabajadores) puntos.push(["users", `Tu plan permite ${maxTrabajadores} trabajadores activos.`]);
  return (
    <Tarjeta className="p-5 flex flex-col gap-3">
      <h2 className="font-display font-bold text-lg text-ink">Cómo funciona</h2>
      <ul className="flex flex-col gap-2.5 text-[15px] text-ink-2">
        {puntos.map(([icono, texto]) => (
          <li key={texto} className="flex gap-3"><Icono name={icono} size={18} className="mt-0.5 text-brand" />{texto}</li>
        ))}
      </ul>
    </Tarjeta>
  );
}
