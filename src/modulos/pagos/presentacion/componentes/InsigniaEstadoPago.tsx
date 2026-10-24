import { Insignia } from "@/compartido/ui";
import type { EstadoPago } from "../../dominio";

const ETIQUETA_ESTADO: Record<EstadoPago, { label: string; tone: "ok" | "wait" }> = {
  validado: { label: "Validado", tone: "ok" },
  pendiente: { label: "Pendiente", tone: "wait" },
};

export function InsigniaEstadoPago({ estado }: { estado: EstadoPago }) {
  const e = ETIQUETA_ESTADO[estado];
  return <Insignia tone={e.tone}>{e.label}</Insignia>;
}
