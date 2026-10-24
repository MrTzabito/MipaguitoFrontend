import { useId, useState } from "react";
import { describirCupo, planesDisponibles, usePlanes } from "@/modulos/planes";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, Campo, ErrorFormulario, Icono, Modal, Selector, Esqueleto, useAviso } from "@/compartido/ui";
import { formatFecha, formatSoles } from "@/compartido/utilidades";
import { periodoDeRenovacion } from "../../dominio";
import { useRenovarSuscripcion } from "../hooks/useSuscripciones";

export type NegocioARenovar = {
  id: string;
  nombre: string;
  titular: string;
  planActualId?: string;
  ultima?: { fin: Date };
};

type Props = { negocio: NegocioARenovar | null; onClose: () => void };

export function DialogoRenovarSuscripcion({ negocio, onClose }: Props) {
  return (
    <Modal open={!!negocio} onClose={onClose} labelledBy="rn-t">
      {negocio && <Contenido key={negocio.id} negocio={negocio} onClose={onClose} />}
    </Modal>
  );
}

function Contenido({ negocio, onClose }: { negocio: NegocioARenovar; onClose: () => void }) {
  const selectId = useId();
  const toast = useAviso();
  const planes = usePlanes();
  const renovar = useRenovarSuscripcion();
  const disponibles = planesDisponibles(planes.data ?? []);
  const [planElegido, setPlanElegido] = useState(negocio.planActualId);
  const plan = disponibles.find((p) => p.id === planElegido) ?? disponibles[0];
  const periodo = plan ? periodoDeRenovacion(negocio.ultima, plan.duracionDias, new Date()) : undefined;

  const confirmar = () => {
    if (!plan || !periodo) return;
    renovar.mutate(
      { negocioId: negocio.id, planId: plan.id },
      {
        onSuccess: (s) => {
          toast({ title: "Suscripción renovada", meta: `${negocio.nombre} · hasta el ${formatFecha(s.fin)}` });
          onClose();
        },
      },
    );
  };

  return (
    <div className="p-6 flex flex-col gap-4">
      <h2 id="rn-t" className="font-display font-bold text-xl text-ink">Renovar suscripción</h2>
      <p className="text-[15px] text-muted -mt-2">{negocio.nombre} · {negocio.titular}</p>
      {planes.isPending ? (
        <Esqueleto className="h-12" />
      ) : (
        <Campo label="Plan" htmlFor={selectId}>
          <Selector id={selectId} value={plan?.id ?? ""} onChange={(e) => setPlanElegido(e.target.value)}>
            {disponibles.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre} · {describirCupo(p.maxTrabajadores)} · {formatSoles(p.precio)}</option>
            ))}
          </Selector>
        </Campo>
      )}
      {plan && periodo && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Dato k="Empieza" v={formatFecha(periodo.inicio)} />
            <Dato k="Termina" v={formatFecha(periodo.fin)} />
          </div>
          <p className="flex items-start gap-2 text-sm text-ink-2 bg-surface-soft rounded-[12px] p-3">
            <Icono name="calendar" size={16} className="mt-0.5 text-brand" />
            {periodo.adelantada
              ? "Renovación adelantada: el nuevo periodo empieza cuando termina el actual. Se registra como una suscripción nueva."
              : "La suscripción ya venció: el nuevo periodo empieza hoy y el acceso vuelve al toque."}
          </p>
          <div className="flex items-center justify-between p-3 rounded-[12px] border border-line">
            <span className="text-muted">Total a cobrar</span>
            <span className="font-display font-bold text-xl text-ink">{formatSoles(plan.precio)}</span>
          </div>
        </>
      )}
      <ErrorFormulario>{(planes.isError && mensajeDeError(planes.error)) || (renovar.isError && mensajeDeError(renovar.error))}</ErrorFormulario>
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-1">
        <Boton variant="ghost" onClick={onClose}>Cancelar</Boton>
        <Boton icon="refresh" onClick={confirmar} disabled={!plan} cargando={renovar.isPending}>Registrar renovación</Boton>
      </div>
    </div>
  );
}

function Dato({ k, v }: { k: string; v: string }) {
  return (
    <div className="p-3 rounded-[12px] bg-surface-soft">
      <div className="text-xs text-subtle">{k}</div>
      <div className="font-semibold text-ink">{v}</div>
    </div>
  );
}
