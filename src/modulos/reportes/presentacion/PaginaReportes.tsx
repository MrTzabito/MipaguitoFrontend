import { useState } from "react";
import { GraficoBarras, BarrasHorizontales, TablaDatos, EstadoError, EncabezadoPagina, TarjetaDato, EsqueletoDato } from "@/compartido/componentes";
import { Tarjeta, Segmentado } from "@/compartido/ui";
import { formatSoles, formatSolesEntero, plural } from "@/compartido/utilidades";
import { ingresoMensualDePlan, totalSerie, type MesesReporte } from "../dominio/reporte";
import { useReporte } from "./useReporte";

export function PaginaReportes() {
  const [meses, setMeses] = useState<MesesReporte>(6);
  const reporte = useReporte(meses);

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoPagina
        title="Reportes"
        subtitle="Indicadores comerciales"
        actions={
          <Segmentado
            value={String(meses) as "3" | "6"}
            onChange={(v) => setMeses(Number(v) as MesesReporte)}
            options={[{ value: "3", label: "3 meses" }, { value: "6", label: "6 meses" }]}
          />
        }
      />
      {reporte.isError ? (
        <EstadoError error={reporte.error} onRetry={() => void reporte.refetch()} />
      ) : reporte.isPending ? (
        <div className="grid gap-3 sm:gap-4 grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <EsqueletoDato key={i} />)}</div>
      ) : (
        <>
          <div className="grid gap-3 sm:gap-4 grid-cols-2 xl:grid-cols-4">
            <TarjetaDato label="Ingresos del periodo" icon="wallet" value={formatSoles(totalSerie(reporte.data.ingresosPorMes))} foot={plural(reporte.data.ingresosPorMes.length, "mes", "meses")} />
            <TarjetaDato label="Ingreso por titular" icon="receipt" value={formatSoles(reporte.data.indicadores.ingresoPromedioPorTitular)} foot="Promedio mensual" />
            <TarjetaDato label="Renovación" icon="refresh" value={`${reporte.data.indicadores.tasaRenovacion}%`} foot="Renuevan al vencer" />
            <TarjetaDato label="Titulares nuevos" icon="store" value={`+${reporte.data.indicadores.titularesNuevos90Dias}`} foot="Últimos 90 días" />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Tarjeta className="p-5 flex flex-col gap-3 min-w-0">
              <h2 className="font-display font-bold text-lg text-ink">Ingresos por mes</h2>
              <GraficoBarras data={reporte.data.ingresosPorMes} highlightLast format={formatSolesEntero} label="Ingresos por mes" />
            </Tarjeta>
            <Tarjeta className="p-5 flex flex-col gap-3 min-w-0">
              <h2 className="font-display font-bold text-lg text-ink">Titulares por rubro</h2>
              <BarrasHorizontales data={reporte.data.titularesPorRubro} />
            </Tarjeta>
          </div>
          <TablaDatos
            rows={reporte.data.planes}
            rowKey={(p) => p.id}
            columns={[
              { key: "n", title: "Plan", render: (p) => <b className="font-semibold">{p.nombre}</b> },
              { key: "t", title: "Titulares", align: "right", render: (p) => p.titulares },
              { key: "p", title: "Precio", align: "right", render: (p) => formatSoles(p.precio) },
              { key: "i", title: "Ingreso mensual", align: "right", render: (p) => formatSoles(ingresoMensualDePlan(p)) },
            ]}
          />
        </>
      )}
    </div>
  );
}
