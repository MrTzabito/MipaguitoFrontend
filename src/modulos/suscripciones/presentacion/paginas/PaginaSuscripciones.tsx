import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { TablaDatos, EstadoVacio, EstadoError, EncabezadoPagina, EsqueletoDato } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { useAhora } from "@/compartido/hooks";
import { Boton, Segmentado } from "@/compartido/ui";
import { formatFecha, formatSoles } from "@/compartido/utilidades";
import { estadoDeSuscripcion, type EstadoSuscripcion, type SuscripcionDeNegocio } from "../../dominio";
import { InsigniaEstadoSuscripcion } from "../componentes/InsigniaEstadoSuscripcion";
import { DialogoRenovarSuscripcion, type NegocioARenovar } from "../componentes/DialogoRenovarSuscripcion";
import { useSuscripcionesPorNegocio } from "../hooks/useSuscripciones";

type Pestana = "todas" | Exclude<EstadoSuscripcion, "sin_plan">;

export function PaginaSuscripciones() {
  const navigate = useNavigate();
  const ahora = useAhora(60_000);
  const filas = useSuscripcionesPorNegocio();
  const [pestana, setPestana] = useState<Pestana>("todas");
  const [renovar, setRenovar] = useState<NegocioARenovar | null>(null);

  const conEstado = useMemo(() => (filas.data ?? []).map((f) => ({ ...f, estado: estadoDeSuscripcion(f.ultima, ahora) })), [filas.data, ahora]);
  const visibles = conEstado
    .filter((f) => pestana === "todas" || f.estado === pestana)
    .sort((a, b) => (a.ultima?.fin.getTime() ?? 0) - (b.ultima?.fin.getTime() ?? 0));
  const contar = (e: EstadoSuscripcion) => conEstado.filter((f) => f.estado === e).length;

  const abrirRenovacion = (f: SuscripcionDeNegocio) =>
    setRenovar({ id: f.negocio.id, nombre: f.negocio.nombre, titular: f.negocio.titular, planActualId: f.plan?.id, ultima: f.ultima });

  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPagina title="Suscripciones" subtitle="Asigna, renueva y revisa vencimientos" />
      <div className="overflow-x-auto no-scrollbar">
        <Segmentado
          value={pestana}
          onChange={setPestana}
          options={[
            { value: "todas", label: `Todas (${conEstado.length})` },
            { value: "por_vencer", label: `Por vencer (${contar("por_vencer")})` },
            { value: "vencida", label: `Vencidas (${contar("vencida")})` },
            { value: "vigente", label: `Vigentes (${contar("vigente")})` },
          ]}
        />
      </div>
      {filas.isError ? (
        <EstadoError error={filas.error} onRetry={() => void filas.refetch()} />
      ) : filas.isPending ? (
        <EsqueletoDato className="h-[360px]" />
      ) : (
        <TablaDatos
          rows={visibles}
          rowKey={(f) => f.negocio.id}
          empty={<EstadoVacio icon="card" title="Nada por aquí" text="No hay suscripciones en este estado." />}
          columns={[
            {
              key: "negocio",
              title: "Negocio",
              render: (f) => (
                <button type="button" className="text-left cursor-pointer" onClick={() => void navigate(rutas.admin.titular(f.negocio.id))}>
                  <b className="font-semibold hover:underline">{f.negocio.nombre}</b>
                  <span className="block text-[13px] text-subtle">{f.negocio.titular}</span>
                </button>
              ),
            },
            { key: "plan", title: "Plan", render: (f) => (f.plan ? `${f.plan.nombre} · ${formatSoles(f.plan.precio)}` : "—") },
            { key: "periodo", title: "Periodo", render: (f) => (f.ultima ? `${formatFecha(f.ultima.inicio)} – ${formatFecha(f.ultima.fin)}` : "—") },
            { key: "estado", title: "Estado", render: (f) => <InsigniaEstadoSuscripcion ultima={f.ultima} ahora={ahora} suspendido={!f.negocio.activo} /> },
            {
              key: "accion",
              title: "Acción",
              align: "right",
              render: (f) => (
                <Boton size="sm" variant={f.estado === "vigente" ? "soft" : "outline"} icon="refresh" disabled={!f.negocio.activo} onClick={() => abrirRenovacion(f)}>
                  Renovar
                </Boton>
              ),
            },
          ]}
        />
      )}
      <DialogoRenovarSuscripcion negocio={renovar} onClose={() => setRenovar(null)} />
    </div>
  );
}
