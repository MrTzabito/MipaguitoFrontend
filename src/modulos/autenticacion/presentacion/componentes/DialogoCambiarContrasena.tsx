import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, Campo, ErrorFormulario, Modal, useAviso } from "@/compartido/ui";
import { LONGITUD_MINIMA_CONTRASENA } from "../../dominio";
import { esquemaCambiarContrasena, type CambiarContrasenaValores } from "../formularios/esquemasAutenticacion";
import { useCambiarContrasena } from "../hooks/useCuenta";
import { CampoContrasena } from "./CampoContrasena";

export function DialogoCambiarContrasena({ open, onClose }: { open: boolean; onClose: () => void }) {
  const tituloId = useId();
  const toast = useAviso();
  const cambiar = useCambiarContrasena();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CambiarContrasenaValores>({
    resolver: zodResolver(esquemaCambiarContrasena),
    defaultValues: { actual: "", nueva: "", repetir: "" },
  });

  const cerrar = () => {
    reset();
    cambiar.reset();
    onClose();
  };

  const enviar = handleSubmit(({ actual, nueva }) =>
    cambiar.mutate(
      { actual, nueva },
      {
        onSuccess: () => {
          toast({ title: "Contraseña actualizada", meta: "Úsala la próxima vez que entres." });
          cerrar();
        },
      },
    ),
  );

  return (
    <Modal open={open} onClose={cerrar} labelledBy={tituloId}>
      <form onSubmit={enviar} className="p-6 flex flex-col gap-4" noValidate>
        <h2 id={tituloId} className="font-display font-bold text-xl text-ink">Cambiar contraseña</h2>
        <Campo label="Contraseña actual" htmlFor="pw-a" error={errors.actual?.message}>
          <CampoContrasena id="pw-a" autoComplete="current-password" aria-invalid={!!errors.actual} {...register("actual")} />
        </Campo>
        <Campo label="Nueva contraseña" htmlFor="pw-n" hint={`Mínimo ${LONGITUD_MINIMA_CONTRASENA} caracteres.`} error={errors.nueva?.message}>
          <CampoContrasena id="pw-n" autoComplete="new-password" aria-invalid={!!errors.nueva} {...register("nueva")} />
        </Campo>
        <Campo label="Repite la nueva contraseña" htmlFor="pw-r" error={errors.repetir?.message}>
          <CampoContrasena id="pw-r" autoComplete="new-password" aria-invalid={!!errors.repetir} {...register("repetir")} />
        </Campo>
        <ErrorFormulario>{cambiar.isError && mensajeDeError(cambiar.error)}</ErrorFormulario>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-2">
          <Boton variant="ghost" onClick={cerrar}>Cancelar</Boton>
          <Boton type="submit" cargando={cambiar.isPending}>Guardar contraseña</Boton>
        </div>
      </form>
    </Modal>
  );
}
