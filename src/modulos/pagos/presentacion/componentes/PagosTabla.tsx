import { TablaDatos } from "@/compartido/componentes";
import { formatFecha, formatHora, formatSoles } from "@/compartido/utilidades";
import { estadoDePago, type Pago } from "../../dominio";
import { CodigoSeguridad } from "./CodigoSeguridad";
import { InsigniaEstadoPago } from "./InsigniaEstadoPago";

/** Vista de escritorio del titular. */
export function PagosTabla({ pagos, onOpen }: { pagos: Pago[]; onOpen: (p: Pago) => void }) {
  return (
    <TablaDatos<Pago>
      rows={pagos}
      rowKey={(p) => p.id}
      onRowClick={onOpen}
      pageSize={10}
      columns={[
        { key: "monto", title: "Monto", render: (p) => <span className="font-display font-bold text-base">{formatSoles(p.monto)}</span> },
        { key: "cliente", title: "Cliente", render: (p) => <span className="font-semibold">{p.pagador}</span> },
        { key: "fecha", title: "Fecha y hora", render: (p) => `${formatFecha(p.fecha)} · ${formatHora(p.fecha)}` },
        { key: "codigo", title: "Código", render: (p) => <CodigoSeguridad codigo={p.codigoSeguridad} /> },
        { key: "estado", title: "Estado", render: (p) => <InsigniaEstadoPago estado={estadoDePago(p)} /> },
        { key: "valido", title: "Validó", render: (p) => (p.validacion ? `${p.validacion.validadoPor} · ${formatHora(p.validacion.validadoEl)}` : "—") },
      ]}
    />
  );
}
