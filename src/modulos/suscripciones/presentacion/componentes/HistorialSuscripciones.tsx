import { TablaDatos, type Columna } from "@/compartido/componentes";
import { formatFecha, formatSoles } from "@/compartido/utilidades";
import type { Suscripcion } from "../../dominio";
import { InsigniaEstadoPeriodo } from "./InsigniaEstadoSuscripcion";

type Props = { historial: Suscripcion[]; ahora: Date; mostrarRegistro?: boolean };

export function HistorialSuscripciones({ historial, ahora, mostrarRegistro }: Props) {
  const columnas: Columna<Suscripcion>[] = [
    { key: "periodo", title: "Periodo", render: (s) => <span className="font-semibold">{formatFecha(s.inicio)} – {formatFecha(s.fin)}</span> },
    { key: "plan", title: "Plan", render: (s) => s.plan.nombre },
    { key: "monto", title: "Monto", align: "right", render: (s) => formatSoles(s.monto) },
    ...(mostrarRegistro ? [{ key: "registro", title: "Registró", render: (s: Suscripcion) => s.registradoPor }] : []),
    { key: "estado", title: "Estado", render: (s) => <InsigniaEstadoPeriodo suscripcion={s} ahora={ahora} /> },
  ];
  return <TablaDatos rows={historial} rowKey={(s) => s.id} pageSize={6} columns={columnas} />;
}
