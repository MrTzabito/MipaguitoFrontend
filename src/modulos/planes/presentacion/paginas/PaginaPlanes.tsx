import { useState } from "react";
import { EstadoError, EncabezadoPagina, EsqueletoDato } from "@/compartido/componentes";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, useAviso } from "@/compartido/ui";
import { DURACION_PLAN_DIAS, type Plan } from "../../dominio";
import { TarjetaPlan } from "../componentes/TarjetaPlan";
import { DialogoFormularioPlan } from "../componentes/DialogoFormularioPlan";
import { useCambiarDisponibilidadPlan, usePlanes } from "../hooks/usePlanes";

export function PaginaPlanes() {
  const toast = useAviso();
  const planes = usePlanes();
  const disponibilidad = useCambiarDisponibilidadPlan();
  const [edit, setEdit] = useState<Plan | "nuevo" | null>(null);

  const cambiarDisponibilidad = (plan: Plan, activo: boolean) =>
    disponibilidad.mutate(
      { id: plan.id, activo },
      {
        onSuccess: () =>
          toast({ title: activo ? "Plan disponible" : "Plan oculto", meta: activo ? `${plan.nombre} ya se puede asignar` : `${plan.nombre} ya no se asigna a nuevos titulares` }),
        onError: (e) => toast({ title: "No se pudo cambiar el plan", meta: mensajeDeError(e) }),
      },
    );

  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPagina
        title="Planes"
        subtitle={`Todos duran ${DURACION_PLAN_DIAS} días; cambian el precio y el límite de trabajadores`}
        actions={<Boton icon="plus" size="sm" onClick={() => setEdit("nuevo")}>Nuevo plan</Boton>}
      />
      {planes.isError ? (
        <EstadoError error={planes.error} onRetry={() => void planes.refetch()} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {planes.isPending
            ? Array.from({ length: 3 }, (_, i) => <EsqueletoDato key={i} className="h-[260px]" />)
            : planes.data.map((p) => (
                <TarjetaPlan
                  key={p.id}
                  plan={p}
                  cambiando={disponibilidad.isPending && disponibilidad.variables.id === p.id}
                  onEditar={() => setEdit(p)}
                  onCambiarDisponibilidad={(activo) => cambiarDisponibilidad(p, activo)}
                />
              ))}
        </div>
      )}
      {edit && <DialogoFormularioPlan key={edit === "nuevo" ? "nuevo" : edit.id} open plan={edit === "nuevo" ? null : edit} onClose={() => setEdit(null)} />}
    </div>
  );
}
