import { useMemo } from "react";
import { useNavigate } from "react-router";
import { InsigniaEstadoSuscripcion } from "@/modulos/suscripciones";
import { Avatar, EstadoVacio } from "@/compartido/componentes";
import { rutas } from "@/compartido/constantes/rutas";
import { Tarjeta, Esqueleto } from "@/compartido/ui";
import { formatFecha } from "@/compartido/utilidades";
import { negociosQueRequierenAtencion } from "../../dominio";
import { useNegocios } from "../hooks/useNegocios";

/** Lista corta del dashboard: suscripciones por vencer o vencidas. */
export function NegociosPorAtender({ ahora, limite = 5 }: { ahora: Date; limite?: number }) {
  const navigate = useNavigate();
  const negocios = useNegocios();
  const lista = useMemo(() => negociosQueRequierenAtencion(negocios.data ?? [], ahora).slice(0, limite), [negocios.data, ahora, limite]);

  if (negocios.isPending) return <Esqueleto className="h-[280px] !rounded-lg" />;
  return (
    <Tarjeta className="divide-y divide-line overflow-hidden">
      {lista.length === 0 ? (
        <EstadoVacio icon="check" title="Todo al día" text="Ninguna suscripción vence en los próximos días." />
      ) : (
        lista.map((n) => (
          <button key={n.id} type="button" onClick={() => void navigate(rutas.admin.titular(n.id))} className="w-full flex items-center gap-3 p-4 text-left cursor-pointer hover:bg-surface-soft/60">
            <Avatar name={n.nombre} className="size-10 text-sm" />
            <span className="flex-1 min-w-0">
              <span className="block font-semibold text-ink truncate">{n.nombre}</span>
              <span className="block text-sm text-subtle">Plan {n.plan?.nombre ?? "—"} · vence {n.ultimaSuscripcion ? formatFecha(n.ultimaSuscripcion.fin) : "—"}</span>
            </span>
            <InsigniaEstadoSuscripcion ultima={n.ultimaSuscripcion} ahora={ahora} suspendido={!n.activo} />
          </button>
        ))
      )}
    </Tarjeta>
  );
}
