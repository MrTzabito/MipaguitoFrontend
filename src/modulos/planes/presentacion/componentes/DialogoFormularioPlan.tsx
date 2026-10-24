import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, Campo, ErrorFormulario, Icono, Entrada, Modal, useAviso } from "@/compartido/ui";
import { DURACION_PLAN_DIAS, type Plan } from "../../dominio";
import { aDatosPlan, esquemaFormularioPlan, valoresIniciales, type ValoresFormularioPlan } from "../formularios/esquemaPlan";
import { useGuardarPlan } from "../hooks/usePlanes";

type Props = { open: boolean; plan: Plan | null; onClose: () => void };

export function DialogoFormularioPlan({ open, plan, onClose }: Props) {
  const tituloId = useId();
  const toast = useAviso();
  const guardar = useGuardarPlan();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<ValoresFormularioPlan>({
    resolver: zodResolver(esquemaFormularioPlan),
    defaultValues: valoresIniciales(plan),
  });

  const enviar = handleSubmit((valores) => {
    const datos = aDatosPlan(valores);
    guardar.mutate(
      { id: plan?.id, datos },
      {
        onSuccess: () => {
          toast({ title: plan ? "Plan actualizado" : "Plan creado", meta: datos.nombre });
          onClose();
        },
      },
    );
  });

  return (
    <Modal open={open} onClose={onClose} labelledBy={tituloId}>
      <form onSubmit={enviar} noValidate className="p-6 flex flex-col gap-4">
        <h2 id={tituloId} className="font-display font-bold text-xl text-ink">{plan ? `Editar plan ${plan.nombre}` : "Nuevo plan"}</h2>
        <Campo label="Nombre" htmlFor="pf-n" error={errors.nombre?.message}>
          <Entrada id="pf-n" aria-invalid={!!errors.nombre} {...register("nombre")} />
        </Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Precio (S/)" htmlFor="pf-p" error={errors.precio?.message}>
            <Entrada
              id="pf-p"
              inputMode="decimal"
              placeholder="29.90"
              aria-invalid={!!errors.precio}
              {...register("precio", { onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValue("precio", e.target.value.replace(",", ".")) })}
            />
          </Campo>
          <Campo label="Máx. trabajadores" htmlFor="pf-m" error={errors.maxTrabajadores?.message}>
            <Entrada
              id="pf-m"
              inputMode="numeric"
              placeholder="5"
              aria-invalid={!!errors.maxTrabajadores}
              {...register("maxTrabajadores", { onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValue("maxTrabajadores", e.target.value.replace(/\D/g, "")) })}
            />
          </Campo>
        </div>
        <Campo label="Descripción" htmlFor="pf-d" hint="La ve el equipo comercial al asignar planes.">
          <Entrada id="pf-d" {...register("descripcion")} />
        </Campo>
        <p className="flex items-center gap-2 text-sm text-muted"><Icono name="calendar" size={16} />Duración fija: {DURACION_PLAN_DIAS} días.</p>
        <ErrorFormulario>{guardar.isError && mensajeDeError(guardar.error)}</ErrorFormulario>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-1">
          <Boton variant="ghost" onClick={onClose}>Cancelar</Boton>
          <Boton type="submit" cargando={guardar.isPending}>{plan ? "Guardar cambios" : "Crear plan"}</Boton>
        </div>
      </form>
    </Modal>
  );
}
