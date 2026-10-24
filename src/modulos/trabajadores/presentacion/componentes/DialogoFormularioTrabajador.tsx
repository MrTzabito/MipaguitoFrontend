import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { mensajeDeError } from "@/compartido/lib/http";
import { Boton, Campo, ErrorFormulario, Entrada, Modal } from "@/compartido/ui";
import { CampoContrasena } from "@/modulos/autenticacion";
import { sugerirUsuario, type Trabajador } from "../../dominio";
import { esquemaEditarTrabajador, esquemaNuevoTrabajador, type ValoresFormularioTrabajador } from "../formularios/esquemaTrabajador";

type Props = {
  open: boolean;
  /** `null` para registrar uno nuevo. */
  trabajador: Trabajador | null;
  onClose: () => void;
  onGuardar: (valores: ValoresFormularioTrabajador) => void;
  guardando: boolean;
  error: unknown;
};

export function DialogoFormularioTrabajador({ open, trabajador, onClose, onGuardar, guardando, error }: Props) {
  const tituloId = useId();
  const esNuevo = !trabajador;
  const { register, handleSubmit, setValue, getValues, formState: { errors, dirtyFields } } = useForm<ValoresFormularioTrabajador>({
    resolver: zodResolver(esNuevo ? esquemaNuevoTrabajador : esquemaEditarTrabajador),
    defaultValues: { nombre: trabajador?.nombre ?? "", telefono: trabajador?.telefono ?? "", usuario: trabajador?.usuario ?? "", claveTemporal: "" },
  });

  // Mientras no lo toque, el usuario se sugiere a partir del nombre.
  const alCambiarNombre = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (esNuevo && !dirtyFields.usuario) setValue("usuario", sugerirUsuario(e.target.value));
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy={tituloId}>
      <form onSubmit={handleSubmit(onGuardar)} className="p-6 flex flex-col gap-4" noValidate>
        <h2 id={tituloId} className="font-display font-bold text-xl text-ink">{esNuevo ? "Nuevo trabajador" : "Editar trabajador"}</h2>
        <Campo label="Nombre y apellido" htmlFor="wf-n" error={errors.nombre?.message}>
          <Entrada id="wf-n" autoComplete="name" placeholder="Ej. Kevin Huamán" aria-invalid={!!errors.nombre} {...register("nombre", { onChange: alCambiarNombre })} />
        </Campo>
        <Campo label="Celular" htmlFor="wf-t" error={errors.telefono?.message}>
          <Entrada id="wf-t" inputMode="numeric" autoComplete="tel" placeholder="987 654 321" aria-invalid={!!errors.telefono} {...register("telefono")} />
        </Campo>
        <Campo label="Usuario para entrar" htmlFor="wf-u" error={errors.usuario?.message} hint="Con este usuario entra a MiPaguito.">
          <Entrada
            id="wf-u"
            autoCapitalize="none"
            placeholder="kevin.huaman"
            aria-invalid={!!errors.usuario}
            {...register("usuario", { onChange: () => setValue("usuario", getValues("usuario").toLowerCase()) })}
          />
        </Campo>
        <Campo label={esNuevo ? "Contraseña" : "Nueva contraseña"} htmlFor="wf-c" error={errors.claveTemporal?.message} hint={esNuevo ? undefined : "Opcional. Úsala para restablecer el acceso del trabajador."}>
          <CampoContrasena id="wf-c" autoComplete="new-password" aria-invalid={!!errors.claveTemporal} {...register("claveTemporal")} />
        </Campo>
        <ErrorFormulario>{error ? mensajeDeError(error) : null}</ErrorFormulario>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-2">
          <Boton variant="ghost" onClick={onClose}>Cancelar</Boton>
          <Boton type="submit" cargando={guardando}>{esNuevo ? "Agregar trabajador" : "Guardar cambios"}</Boton>
        </div>
      </form>
    </Modal>
  );
}
