import { Link } from "react-router";
import { ActividadReciente } from "@/modulos/auditoria";
import { NegociosPorAtender } from "@/modulos/negocios";
import { useReporte, variacionUltimoMes } from "@/modulos/reportes";
import { GraficoArea, GraficoBarras, EstadoError, EncabezadoPagina, TituloSeccion, TarjetaDato, EsqueletoDato } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { useAhora } from "@/compartido/hooks";
import { variantesBoton, Tarjeta, Icono } from "@/compartido/ui";
import { formatFecha, formatSoles, formatSolesEntero } from "@/compartido/utilidades";

export function PaginaPanelAdmin() {
  const ahora = useAhora(60_000);
  const reporte = useReporte(6);
  const ingresos = reporte.data?.ingresosPorMes ?? [];
  const mesActual = ingresos[ingresos.length - 1];
  const variacion = variacionUltimoMes(ingresos);

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoPagina
        title="Dashboard"
        subtitle={`Resumen de la plataforma · ${formatFecha(ahora)}`}
        actions={<Link to={rutas.admin.nuevoTitular} className={variantesBoton({ size: "sm" })}><Icono name="plus" />Nuevo titular</Link>}
      />
      {reporte.isError ? (
        <EstadoError error={reporte.error} onRetry={() => void reporte.refetch()} />
      ) : (
        <>
          <div className="grid gap-3 sm:gap-4 grid-cols-2 xl:grid-cols-4">
            {!reporte.data ? (
              Array.from({ length: 4 }, (_, i) => <EsqueletoDato key={i} />)
            ) : (
              <>
                <TarjetaDato label="Titulares activos" icon="store" value={String(reporte.data.indicadores.titularesActivos)} trend={{ dir: "up", text: `+${reporte.data.indicadores.titularesNuevosMes}` }} foot="este mes" />
                <TarjetaDato label="Suscripciones vigentes" icon="card" value={String(reporte.data.indicadores.suscripcionesVigentes)} foot={`${reporte.data.indicadores.suscripcionesPorVencer} vencen en 5 días`} />
                <TarjetaDato label="Suscripciones vencidas" icon="alert" value={String(reporte.data.indicadores.suscripcionesVencidas)} foot={reporte.data.indicadores.suscripcionesVencidas ? "Sin acceso ahora" : "Ninguna"} />
                <TarjetaDato
                  label={`Ingresos de ${mesActual?.etiqueta ?? "este mes"}`}
                  icon="wallet"
                  value={formatSoles(mesActual?.valor ?? 0)}
                  trend={{ dir: variacion >= 0 ? "up" : "down", text: `${variacion >= 0 ? "+" : ""}${variacion}%` }}
                  foot="vs. mes anterior"
                />
              </>
            )}
          </div>
          {reporte.data && (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
              <Tarjeta className="p-5 flex flex-col gap-3 min-w-0">
                <div>
                  <h2 className="font-display font-bold text-lg text-ink">Ingresos por suscripciones</h2>
                  <p className="text-sm text-muted">Últimos 6 meses, en soles</p>
                </div>
                <GraficoArea data={ingresos} format={formatSolesEntero} label="Ingresos por suscripciones de los últimos 6 meses" />
              </Tarjeta>
              <Tarjeta className="p-5 flex flex-col gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-ink">Titulares por plan</h2>
                  <p className="text-sm text-muted">Solo titulares activos</p>
                </div>
                <GraficoBarras data={reporte.data.titularesPorPlan} height={220} label="Titulares activos por plan" />
              </Tarjeta>
            </div>
          )}
        </>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-3 min-w-0">
          <TituloSeccion right={<Link to={rutas.admin.suscripciones} className={variantesBoton({ variant: "ghost", size: "sm" })}>Ver todas<Icono name="chevron-right" /></Link>}>
            Por vencer o vencidas
          </TituloSeccion>
          <NegociosPorAtender ahora={ahora} />
        </div>
        <div className="flex flex-col gap-3 min-w-0">
          <TituloSeccion right={<Link to={rutas.admin.auditoria} className={variantesBoton({ variant: "ghost", size: "sm" })}>Ver auditoría<Icono name="chevron-right" /></Link>}>
            Actividad reciente
          </TituloSeccion>
          <ActividadReciente ahora={ahora} />
        </div>
      </div>
    </div>
  );
}
