import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { usePlanes } from "@/modulos/planes";
import { InsigniaEstadoSuscripcion } from "@/modulos/suscripciones";
import { Avatar, TablaDatos, EstadoVacio, EstadoError, EncabezadoPagina, EsqueletoDato } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { useAhora } from "@/compartido/hooks";
import { Boton, variantesBoton, Tarjeta, Campo, Icono, Entrada, Selector } from "@/compartido/ui";
import { formatFecha } from "@/compartido/utilidades";
import { filtrarNegocios, type FiltroEstadoNegocio, type FiltrosNegocios, type ResumenNegocio } from "../../dominio";
import { useNegocios } from "../hooks/useNegocios";

const FILTROS_INICIALES: FiltrosNegocios = { texto: "", estado: "todos", planId: "todos" };

export function PaginaNegocios() {
  const navigate = useNavigate();
  const ahora = useAhora(60_000);
  const negocios = useNegocios();
  const planes = usePlanes();
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const filas = useMemo(() => filtrarNegocios(negocios.data ?? [], filtros, ahora), [negocios.data, filtros, ahora]);
  const cambiar = (parcial: Partial<FiltrosNegocios>) => setFiltros((f) => ({ ...f, ...parcial }));

  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPagina
        title="Titulares"
        subtitle={negocios.data ? `${negocios.data.length} negocios registrados` : undefined}
        actions={<Link to={rutas.admin.nuevoTitular} className={variantesBoton({ size: "sm" })}><Icono name="plus" />Nuevo titular</Link>}
      />
      <Tarjeta className="p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_1fr_1fr_auto] items-end">
        <Campo label="Buscar" htmlFor="tq">
          <div className="relative">
            <Icono name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
            <Entrada id="tq" className="pl-10" value={filtros.texto} onChange={(e) => cambiar({ texto: e.target.value })} placeholder="Negocio, titular, distrito o RUC" />
          </div>
        </Campo>
        <Campo label="Estado" htmlFor="te">
          <Selector id="te" value={filtros.estado} onChange={(e) => cambiar({ estado: e.target.value as FiltroEstadoNegocio })}>
            <option value="todos">Todos</option>
            <option value="activos">Activos</option>
            <option value="por_vencer">Por vencer</option>
            <option value="vencidas">Vencidas</option>
            <option value="suspendidos">Suspendidos</option>
          </Selector>
        </Campo>
        <Campo label="Plan" htmlFor="tp">
          <Selector id="tp" value={filtros.planId} onChange={(e) => cambiar({ planId: e.target.value })}>
            <option value="todos">Todos los planes</option>
            {planes.data?.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </Selector>
        </Campo>
        <Boton variant="ghost" onClick={() => setFiltros(FILTROS_INICIALES)}>Limpiar</Boton>
      </Tarjeta>
      {negocios.isError ? (
        <EstadoError error={negocios.error} onRetry={() => void negocios.refetch()} />
      ) : negocios.isPending ? (
        <EsqueletoDato className="h-[420px]" />
      ) : (
        <TablaDatos<ResumenNegocio>
          rows={filas}
          rowKey={(n) => n.id}
          onRowClick={(n) => void navigate(rutas.admin.titular(n.id))}
          empty={<EstadoVacio icon="search" title="Ningún titular coincide" text="Prueba con otro nombre, distrito o estado." />}
          columns={[
            {
              key: "negocio",
              title: "Negocio",
              render: (n) => (
                <span className="flex items-center gap-3">
                  <Avatar name={n.nombre} className="size-9 text-xs max-sm:hidden" />
                  <span><b className="font-semibold">{n.nombre}</b><span className="block text-[13px] text-subtle">{n.titular.nombre} · {n.distrito}</span></span>
                </span>
              ),
            },
            { key: "plan", title: "Plan", render: (n) => n.plan?.nombre ?? "—" },
            { key: "vence", title: "Vence", render: (n) => (n.ultimaSuscripcion ? formatFecha(n.ultimaSuscripcion.fin) : "—") },
            { key: "trab", title: "Trabajadores", align: "right", render: (n) => `${n.trabajadoresActivos} / ${n.plan?.maxTrabajadores ?? "—"}` },
            { key: "estado", title: "Estado", render: (n) => <InsigniaEstadoSuscripcion ultima={n.ultimaSuscripcion} ahora={ahora} suspendido={!n.activo} /> },
          ]}
        />
      )}
    </div>
  );
}
