import { Insignia } from "@/compartido/ui";
import { plural } from "@/compartido/utilidades";
import { diasRestantes, estadoDeSuscripcion, estadoDelPeriodo, type EstadoPeriodo, type Suscripcion } from "../../dominio";

const BADGE = {
  vigente: { tone: "ok", label: "Vigente" },
  por_vencer: { tone: "wait", label: "Por vencer" },
  vencida: { tone: "no", label: "Vencida" },
  sin_plan: { tone: "off", label: "Sin plan" },
} as const;

type Props = {
  ultima?: { fin: Date };
  ahora: Date;
  /** Si el negocio está desactivado, prima sobre la vigencia. */
  suspendido?: boolean;
  /** Muestra "Vence en N días" en lugar de "Por vencer". */
  detallado?: boolean;
};

export function InsigniaEstadoSuscripcion({ ultima, ahora, suspendido, detallado = true }: Props) {
  if (suspendido) return <Insignia tone="no">Suspendido</Insignia>;
  const estado = estadoDeSuscripcion(ultima, ahora);
  if (estado === "por_vencer" && ultima && detallado) {
    return <Insignia tone="wait">Vence en {plural(diasRestantes(ultima, ahora), "día")}</Insignia>;
  }
  const b = BADGE[estado];
  return <Insignia tone={b.tone}>{b.label}</Insignia>;
}

const PERIODO: Record<EstadoPeriodo, { tone: "off" | "brand" | "ok"; label: string }> = {
  terminada: { tone: "off", label: "Terminada" },
  programada: { tone: "brand", label: "Programada" },
  en_curso: { tone: "ok", label: "En curso" },
};

export function InsigniaEstadoPeriodo({ suscripcion, ahora }: { suscripcion: Pick<Suscripcion, "inicio" | "fin">; ahora: Date }) {
  const p = PERIODO[estadoDelPeriodo(suscripcion, ahora)];
  return <Insignia tone={p.tone}>{p.label}</Insignia>;
}
